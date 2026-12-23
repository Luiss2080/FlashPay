import { Request, Response } from "express";
import { pool } from "../config/db";
import { RowDataPacket } from "mysql2";
import { uid } from "../middleware/auth";
import { MONTO_MAXIMO, parseAmount, parseCelular } from "../utils/amount";
import { controlarGasto, notificar } from "../utils/preferencias";

/**
 * Mensaje para la persona: los errores lanzados a propósito (saldo, límites) se
 * muestran tal cual; los de MySQL u otros internos no se filtran al cliente.
 */
export function mensajeDeError(error: any): string {
  if (error && typeof error.code === "string" && /^ER_|^ECONN|^PROTOCOL/.test(error.code)) {
    console.error(error);
    return "No pudimos completar la operación. Inténtalo de nuevo.";
  }
  return error?.message || "No pudimos completar la operación.";
}

export const transfer = async (req: Request, res: Response) => {
  const id_emisor = uid(req);
  const telefono = parseCelular(req.body?.telefono);
  const monto = parseAmount(req.body?.monto);
  if (monto === null) {
    res.status(400).json({ status: "error", message: `Escribe un monto entre S/ 0.01 y S/ ${MONTO_MAXIMO.toLocaleString("es-PE")}` });
    return;
  }
  if (!telefono) {
    res.status(400).json({ status: "error", message: "El celular debe tener 9 dígitos y empezar con 9" });
    return;
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Quién recibe (sin bloquear todavía).
    const [receiverRows] = await connection.query<RowDataPacket[]>(
      "SELECT id_usuario, nombre FROM Usuarios WHERE telefono = ?",
      [telefono],
    );
    if (receiverRows.length === 0) {
      throw new Error("No hay ninguna cuenta FlashPay con ese número");
    }
    const receiver = receiverRows[0];
    if (Number(receiver.id_usuario) === Number(id_emisor)) {
      throw new Error("No puedes enviarte dinero a ti mismo");
    }

    // 2. Se bloquean las dos filas en orden de id: así dos envíos cruzados
    //    (A→B y B→A a la vez) esperan su turno en lugar de trabarse (deadlock).
    const ids = [Number(id_emisor), Number(receiver.id_usuario)].sort((a, b) => a - b);
    const [bloqueadas] = await connection.query<RowDataPacket[]>(
      "SELECT id_usuario, nombre, saldo FROM Usuarios WHERE id_usuario IN (?, ?) ORDER BY id_usuario FOR UPDATE",
      ids,
    );
    const sender = (bloqueadas || []).find((u) => Number(u.id_usuario) === Number(id_emisor));
    if (!sender) {
      throw new Error("Usuario emisor no encontrado");
    }
    if (parseFloat(sender.saldo) < monto) {
      throw new Error("Saldo insuficiente");
    }
    await controlarGasto(connection, id_emisor, monto, "envio");

    // 3. Mover el dinero.
    await connection.query(
      "UPDATE Usuarios SET saldo = saldo - ? WHERE id_usuario = ?",
      [monto, id_emisor],
    );
    await connection.query(
      "UPDATE Usuarios SET saldo = saldo + ? WHERE id_usuario = ?",
      [monto, receiver.id_usuario],
    );

    // 4. Registrar el movimiento.
    const [insert]: any = await connection.query(
      "INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion) VALUES (?, ?, ?, 'transferencia', 'Transferencia')",
      [id_emisor, receiver.id_usuario, monto],
    );

    // 5. Aviso al que recibe (si tiene activos los avisos de movimientos).
    const quien = sender.nombre || "Un usuario FlashPay";
    await notificar(
      connection,
      receiver.id_usuario,
      "transaccion",
      "Recibiste dinero",
      `${quien} te envió S/ ${monto.toFixed(2)}.`,
    );

    await connection.commit();
    res.json({
      status: "success",
      message: "Transferencia realizada",
      id_transaccion: insert?.insertId ?? null,
      destinatario: receiver.nombre ?? null,
    });
  } catch (error: any) {
    await connection.rollback();
    res.status(400).json({ status: "error", message: mensajeDeError(error) });
  } finally {
    connection.release();
  }
};

/** Operadores que ofrece la recarga (los mismos chips de la app). */
const OPERADORES = ["Conecta", "Onda Móvil", "Pulso", "Señal Uno"];

export const topup = async (req: Request, res: Response) => {
  const id_usuario = uid(req);
  const telefono = parseCelular(req.body?.telefono) ?? "";
  const operador = String(req.body.operador ?? "").trim();
  const monto = parseAmount(req.body.monto);
  if (monto === null) {
    res.status(400).json({ status: "error", message: `Escribe un monto entre S/ 0.01 y S/ ${MONTO_MAXIMO.toLocaleString("es-PE")}` });
    return;
  }
  if (!telefono) {
    res.status(400).json({ status: "error", message: "El celular debe tener 9 dígitos y empezar con 9" });
    return;
  }
  if (!OPERADORES.includes(operador)) {
    res.status(400).json({ status: "error", message: "Elige un operador de la lista" });
    return;
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Check balance
    const [rows] = await connection.query<RowDataPacket[]>(
      "SELECT saldo FROM Usuarios WHERE id_usuario = ? FOR UPDATE",
      [id_usuario],
    );
    if (rows.length === 0) throw new Error("Usuario no encontrado");
    if (parseFloat(rows[0].saldo) < monto) throw new Error("Saldo insuficiente");
    await controlarGasto(connection, id_usuario, monto, "servicios");

    // Deduct
    await connection.query(
      "UPDATE Usuarios SET saldo = saldo - ? WHERE id_usuario = ?",
      [monto, id_usuario],
    );

    // Record (Self transaction or service payment style)
    const [insert]: any = await connection.query(
      "INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion) VALUES (?, ?, ?, 'recarga', ?)",
      [id_usuario, id_usuario, monto, `Recarga ${operador} - ${telefono}`],
    );

    await connection.commit();
    res.json({
      status: "success",
      message: "Recarga realizada exitosamente",
      id_transaccion: insert?.insertId ?? null,
    });
  } catch (error: any) {
    await connection.rollback();
    res.status(400).json({ status: "error", message: mensajeDeError(error) });
  } finally {
    connection.release();
  }
};

/** Código de cliente o suministro: 4 a 30 letras, números o guiones. */
const CODIGO_CLIENTE = /^[A-Za-z0-9-]{4,30}$/;

export const payService = async (req: Request, res: Response) => {
  const id_usuario = uid(req);
  const idServicio = Number(req.body?.id_servicio);
  const codigo = String(req.body?.codigo_cliente ?? "").trim().replace(/\s+/g, "");
  const monto = parseAmount(req.body?.monto);
  if (monto === null) {
    res.status(400).json({ status: "error", message: `Escribe un monto entre S/ 0.01 y S/ ${MONTO_MAXIMO.toLocaleString("es-PE")}` });
    return;
  }
  if (!Number.isInteger(idServicio) || idServicio <= 0) {
    res.status(400).json({ status: "error", message: "Elige una empresa de la lista" });
    return;
  }
  if (!CODIGO_CLIENTE.test(codigo)) {
    res.status(400).json({ status: "error", message: "El código de cliente debe tener de 4 a 30 letras o números" });
    return;
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [servicios] = await connection.query<RowDataPacket[]>(
      "SELECT id_servicio, nombre FROM Servicios WHERE id_servicio = ?",
      [idServicio],
    );
    if (!servicios?.length) throw new Error("Esa empresa no está en la lista");

    const [rows] = await connection.query<RowDataPacket[]>(
      "SELECT saldo FROM Usuarios WHERE id_usuario = ? FOR UPDATE",
      [id_usuario],
    );
    if (rows.length === 0) throw new Error("Usuario no encontrado");
    if (parseFloat(rows[0].saldo) < monto) throw new Error("Saldo insuficiente");
    await controlarGasto(connection, id_usuario, monto, "servicios");

    await connection.query(
      "UPDATE Usuarios SET saldo = saldo - ? WHERE id_usuario = ?",
      [monto, id_usuario],
    );

    const [insert]: any = await connection.query(
      "INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion) VALUES (?, ?, ?, 'servicio', ?)",
      [id_usuario, id_usuario, monto, `Pago ${servicios[0].nombre} - ${codigo}`.slice(0, 255)],
    );

    await connection.commit();
    res.json({
      status: "success",
      message: "Servicio pagado exitosamente",
      id_transaccion: insert?.insertId ?? null,
    });
  } catch (error: any) {
    await connection.rollback();
    res.status(400).json({ status: "error", message: mensajeDeError(error) });
  } finally {
    connection.release();
  }
};

/** Topes de «agregar saldo con tarjeta» (no hay pasarela real: el servidor pone el freno). */
export const DEPOSITO_MAXIMO = 2000;
export const DEPOSITO_DIARIO = 5000;

export const deposit = async (req: Request, res: Response) => {
  const id_usuario = uid(req);
  const metodo = String(req.body?.metodo ?? "");
  const monto = parseAmount(req.body?.monto, DEPOSITO_MAXIMO);
  if (monto === null) {
    res.status(400).json({ status: "error", message: `Puedes agregar de S/ 0.01 a S/ ${DEPOSITO_MAXIMO.toLocaleString("es-PE")} por vez` });
    return;
  }
  if (metodo !== "tarjeta") {
    res.status(400).json({ status: "error", message: "Para efectivo o voucher genera una recarga pendiente" });
    return;
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Bloquea la fila: dos recargas a la vez no pueden saltarse el tope diario.
    const [rows] = await connection.query<RowDataPacket[]>(
      "SELECT saldo FROM Usuarios WHERE id_usuario = ? FOR UPDATE",
      [id_usuario],
    );
    if (rows.length === 0) throw new Error("Usuario no encontrado");
    const [hoy] = await connection.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(monto), 0) AS total FROM Transacciones
       WHERE id_receptor = ? AND tipo = 'ingreso' AND descripcion LIKE 'Ingreso vía tarjeta%' AND fecha >= CURDATE()`,
      [id_usuario],
    );
    const llevas = Number(hoy?.[0]?.total) || 0;
    if (llevas + monto > DEPOSITO_DIARIO + 1e-9) {
      const queda = Math.max(0, DEPOSITO_DIARIO - llevas).toFixed(2);
      throw new Error(`Con tarjeta puedes agregar hasta S/ ${DEPOSITO_DIARIO.toLocaleString("es-PE")} al día. Hoy te quedan S/ ${queda}`);
    }

    await connection.query(
      "UPDATE Usuarios SET saldo = saldo + ? WHERE id_usuario = ?",
      [monto, id_usuario],
    );
    const [insert]: any = await connection.query(
      "INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion) VALUES (?, ?, ?, 'ingreso', 'Ingreso vía tarjeta')",
      [id_usuario, id_usuario, monto],
    );

    await connection.commit();
    res.json({
      status: "success",
      message: "Depósito realizado exitosamente",
      id_transaccion: insert?.insertId ?? null,
    });
  } catch (error: any) {
    await connection.rollback();
    res.status(400).json({ status: "error", message: mensajeDeError(error) });
  } finally {
    connection.release();
  }
};
