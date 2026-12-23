import { Request, Response } from "express";
import { pool } from "../config/db";
import { RowDataPacket } from "mysql2";
import { uid } from "../middleware/auth";
import { parseAmount } from "../utils/amount";
import { controlarGasto, notificar } from "../utils/preferencias";

export const transfer = async (req: Request, res: Response) => {
  const id_emisor = uid(req);
  const { telefono } = req.body;
  const monto = parseAmount(req.body.monto);
  if (monto === null) {
    res.status(400).json({ status: "error", message: "Monto invalido" });
    return;
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Get Sender
    const [senderRows] = await connection.query<RowDataPacket[]>(
      // FOR UPDATE: bloquea la fila hasta el commit para que dos envíos a la vez no gasten el mismo saldo.
      "SELECT id_usuario, saldo FROM Usuarios WHERE id_usuario = ? FOR UPDATE",
      [id_emisor],
    );

    if (senderRows.length === 0) {
      throw new Error("Usuario emisor no encontrado");
    }

    const sender = senderRows[0];
    if (parseFloat(sender.saldo) < monto) {
      throw new Error("Saldo insuficiente");
    }

    // 2. Get Receiver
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
    await controlarGasto(connection, id_emisor, monto, "envio");

    // 3. Deduct from Sender
    await connection.query(
      "UPDATE Usuarios SET saldo = saldo - ? WHERE id_usuario = ?",
      [monto, id_emisor],
    );

    // 4. Add to Receiver
    await connection.query(
      "UPDATE Usuarios SET saldo = saldo + ? WHERE id_usuario = ?",
      [monto, receiver.id_usuario],
    );

    // 5. Record Transaction
    const [insert]: any = await connection.query(
      "INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion) VALUES (?, ?, ?, 'transferencia', 'Transferencia')",
      [id_emisor, receiver.id_usuario, monto],
    );

    // 6. Aviso al que recibe (si tiene activos los avisos de movimientos)
    const [emisorNombre] = await connection.query<RowDataPacket[]>(
      "SELECT nombre FROM Usuarios WHERE id_usuario = ?",
      [id_emisor],
    );
    const quien = (Array.isArray(emisorNombre) && emisorNombre[0]?.nombre) || "Un usuario FlashPay";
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
    res.status(400).json({ status: "error", message: error.message });
  } finally {
    connection.release();
  }
};

/** Operadores que ofrece la recarga (los mismos chips de la app). */
const OPERADORES = ["Conecta", "Onda Móvil", "Pulso", "Señal Uno"];

export const topup = async (req: Request, res: Response) => {
  const id_usuario = uid(req);
  const telefono = String(req.body.telefono ?? "").replace(/\D/g, "");
  const operador = String(req.body.operador ?? "").trim();
  const monto = parseAmount(req.body.monto);
  if (monto === null) {
    res.status(400).json({ status: "error", message: "Monto invalido" });
    return;
  }
  if (!/^9\d{8}$/.test(telefono)) {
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
    res.status(400).json({ status: "error", message: error.message });
  } finally {
    connection.release();
  }
};

export const payService = async (req: Request, res: Response) => {
  const id_usuario = uid(req);
  const { id_servicio, codigo_cliente } = req.body;
  const monto = parseAmount(req.body.monto);
  if (monto === null) {
    res.status(400).json({ status: "error", message: "Monto invalido" });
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

    // Record
    const [insert]: any = await connection.query(
      "INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion) VALUES (?, ?, ?, 'servicio', ?)",
      [
        id_usuario,
        id_usuario,
        monto,
        `Pago Servicio #${id_servicio} - ${codigo_cliente}`,
      ],
    );

    await connection.commit();
    res.json({
      status: "success",
      message: "Servicio pagado exitosamente",
      id_transaccion: insert?.insertId ?? null,
    });
  } catch (error: any) {
    await connection.rollback();
    res.status(400).json({ status: "error", message: error.message });
  } finally {
    connection.release();
  }
};

export const deposit = async (req: Request, res: Response) => {
  const id_usuario = uid(req);
  const { metodo } = req.body;
  const monto = parseAmount(req.body.monto);
  if (monto === null) {
    res.status(400).json({ status: "error", message: "Monto invalido" });
    return;
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Add balance (It's a deposit)
    await connection.query(
      "UPDATE Usuarios SET saldo = saldo + ? WHERE id_usuario = ?",
      [monto, id_usuario],
    );

    // Record
    const [insert]: any = await connection.query(
      "INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion) VALUES (?, ?, ?, 'ingreso', ?)",
      [id_usuario, id_usuario, monto, `Ingreso vía ${metodo}`],
    );

    await connection.commit();
    res.json({
      status: "success",
      message: "Depósito realizado exitosamente",
      id_transaccion: insert?.insertId ?? null,
    });
  } catch (error: any) {
    await connection.rollback();
    res.status(400).json({ status: "error", message: error.message });
  } finally {
    connection.release();
  }
};
