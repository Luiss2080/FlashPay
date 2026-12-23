import { Request, Response } from "express";
import { pool } from "../config/db";
import { uid } from "../middleware/auth";
import { MONTO_MAXIMO, parseAmount } from "../utils/amount";

export const getMetas = async (req: Request, res: Response) => {
  const userId = uid(req);
  try {
    const [rows] = await pool.query(
      "SELECT * FROM Metas WHERE id_usuario = ?",
      [userId],
    );
    res.json({ status: "success", metas: rows });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

/** Íconos válidos (los mismos de src/utils/iconosMeta.ts en la app). */
export const ICONOS_META = ["wallet", "airplane", "car", "home", "laptop", "school", "cart", "gift"];
export const MAX_METAS = 20;

export const createMeta = async (req: Request, res: Response) => {
  const user_id = uid(req);
  const title = typeof req.body?.title === "string" ? req.body.title.trim().replace(/\s+/g, " ") : "";
  const icon = ICONOS_META.includes(req.body?.icon) ? req.body.icon : "wallet";
  const target_amount = parseAmount(req.body?.target_amount);
  if (title.length < 2 || title.length > 60) {
    res.status(400).json({ status: "error", message: "El nombre de la meta debe tener de 2 a 60 caracteres" });
    return;
  }
  if (target_amount === null) {
    res.status(400).json({ status: "error", message: `El objetivo debe ser de S/ 0.01 a S/ ${MONTO_MAXIMO.toLocaleString("es-PE")}` });
    return;
  }

  try {
    const [cuantas]: any = await pool.query("SELECT COUNT(*) AS n FROM Metas WHERE id_usuario = ?", [user_id]);
    if (Number(cuantas?.[0]?.n) >= MAX_METAS) {
      res.status(409).json({ status: "error", message: `Puedes tener hasta ${MAX_METAS} metas` });
      return;
    }
    await pool.query(
      "INSERT INTO Metas (id_usuario, titulo, monto_objetivo, icono) VALUES (?, ?, ?, ?)",
      [user_id, title, target_amount, icon],
    );
    res.json({ status: "success", message: "Meta creada" });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

export const addFundsMeta = async (req: Request, res: Response) => {
  const { meta_id } = req.body;
  const amount = parseAmount(req.body.amount);
  if (!meta_id || amount === null) {
    res.status(400).json({ status: "error", message: "Datos incompletos" });
    return;
  }

  const userId = uid(req);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [metas]: any = await connection.query(
      "SELECT id_meta, monto_actual, monto_objetivo FROM Metas WHERE id_meta = ? AND id_usuario = ? FOR UPDATE",
      [meta_id, userId],
    );
    if (!metas.length) {
      await connection.rollback();
      res.status(404).json({ status: "error", message: "Meta no encontrada" });
      return;
    }
    const falta = Math.round((Number(metas[0].monto_objetivo) - Number(metas[0].monto_actual)) * 100) / 100;
    if (Number.isFinite(falta) && metas[0].monto_objetivo !== undefined && amount > falta + 1e-9) {
      await connection.rollback();
      res.status(400).json({
        status: "error",
        message: falta > 0 ? `A esta meta solo le faltan S/ ${falta.toFixed(2)}` : "Esta meta ya está completa",
      });
      return;
    }

    // El abono sale del saldo: se descuenta solo si alcanza.
    const [debito]: any = await connection.query(
      "UPDATE Usuarios SET saldo = saldo - ? WHERE id_usuario = ? AND saldo >= ?",
      [amount, userId, amount],
    );
    if (!debito.affectedRows) {
      await connection.rollback();
      res.status(400).json({ status: "error", message: "Saldo insuficiente" });
      return;
    }

    await connection.query(
      "UPDATE Metas SET monto_actual = monto_actual + ? WHERE id_meta = ? AND id_usuario = ?",
      [amount, meta_id, userId],
    );
    await connection.commit();
    res.json({ status: "success", message: "Fondos agregados" });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ status: "error" });
  } finally {
    connection.release();
  }
};

/** Saca dinero de una meta y lo devuelve al saldo (no puede sacar más de lo ahorrado). */
export const withdrawMeta = async (req: Request, res: Response) => {
  const { meta_id } = req.body;
  const amount = parseAmount(req.body.amount);
  if (!meta_id || amount === null) {
    res.status(400).json({ status: "error", message: "Datos incompletos" });
    return;
  }
  const userId = uid(req);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [metas]: any = await connection.query(
      "SELECT monto_actual FROM Metas WHERE id_meta = ? AND id_usuario = ? FOR UPDATE",
      [meta_id, userId],
    );
    if (!metas.length) {
      await connection.rollback();
      res.status(404).json({ status: "error", message: "Meta no encontrada" });
      return;
    }
    if (Number(metas[0].monto_actual) < amount) {
      await connection.rollback();
      res.status(400).json({ status: "error", message: "La meta no tiene ese monto ahorrado" });
      return;
    }
    await connection.query("UPDATE Metas SET monto_actual = monto_actual - ? WHERE id_meta = ? AND id_usuario = ?", [
      amount,
      meta_id,
      userId,
    ]);
    await connection.query("UPDATE Usuarios SET saldo = saldo + ? WHERE id_usuario = ?", [amount, userId]);
    await connection.commit();
    res.json({ status: "success", message: "Dinero devuelto a tu saldo" });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ status: "error" });
  } finally {
    connection.release();
  }
};

/** Elimina una meta; lo ahorrado en ella vuelve al saldo. */
export const deleteMeta = async (req: Request, res: Response) => {
  const metaId = Number(req.params.id);
  if (!Number.isInteger(metaId) || metaId <= 0) {
    res.status(400).json({ status: "error", message: "Meta no válida" });
    return;
  }
  const userId = uid(req);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [metas]: any = await connection.query(
      "SELECT monto_actual FROM Metas WHERE id_meta = ? AND id_usuario = ? FOR UPDATE",
      [metaId, userId],
    );
    if (!metas.length) {
      await connection.rollback();
      res.status(404).json({ status: "error", message: "Meta no encontrada" });
      return;
    }
    const devuelto = Number(metas[0].monto_actual) || 0;
    if (devuelto > 0) {
      await connection.query("UPDATE Usuarios SET saldo = saldo + ? WHERE id_usuario = ?", [devuelto, userId]);
    }
    await connection.query("DELETE FROM Metas WHERE id_meta = ? AND id_usuario = ?", [metaId, userId]);
    await connection.commit();
    res.json({ status: "success", message: "Meta eliminada", devuelto });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ status: "error" });
  } finally {
    connection.release();
  }
};
