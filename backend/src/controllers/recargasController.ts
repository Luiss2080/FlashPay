import { Request, Response } from "express";
import { randomInt } from "crypto";
import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { uid } from "../middleware/auth";
import { parseAmount } from "../utils/amount";
import { DEPOSITO_MAXIMO } from "./operationsController";

/** Horas que vale un código de pago en efectivo. */
export const HORAS_CODIGO = 48;
/** Días que un voucher puede quedar en revisión. */
export const DIAS_VOUCHER = 7;
/** Recargas pendientes a la vez por cuenta (evita llenar la tabla). */
export const MAX_PENDIENTES = 5;
/** Tamaño máximo de la foto del voucher en base64 (unos 2 MB de imagen). */
export const MAX_FOTO = 2_800_000;

const FOTO = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

/** Ocho dígitos al azar con el generador criptográfico (nunca empieza con 0). */
export const nuevoCodigo = () => String(randomInt(10_000_000, 100_000_000));

/**
 * POST /api/deposit/pending { metodo: "codigo" | "voucher", monto, foto? }
 * Registra una recarga que espera confirmación. El saldo NO cambia aquí.
 */
export const crearRecarga = async (req: Request, res: Response) => {
  const id = uid(req);
  const metodo = req.body?.metodo;
  const monto = parseAmount(req.body?.monto, DEPOSITO_MAXIMO);
  if (metodo !== "codigo" && metodo !== "voucher") {
    res.status(400).json({ status: "error", message: "Elige código de pago o voucher" });
    return;
  }
  if (monto === null) {
    res.status(400).json({ status: "error", message: `Puedes recargar de S/ 0.01 a S/ ${DEPOSITO_MAXIMO.toLocaleString("es-PE")} por vez` });
    return;
  }
  const foto = typeof req.body?.foto === "string" ? req.body.foto : "";
  if (metodo === "voucher" && (!FOTO.test(foto) || foto.length > MAX_FOTO)) {
    res.status(400).json({ status: "error", message: "Adjunta una foto JPG o PNG del voucher de hasta 2 MB" });
    return;
  }

  try {
    const [abiertas] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS n FROM RecargasPendientes WHERE id_usuario = ? AND estado = 'pendiente' AND vence > NOW()",
      [id],
    );
    if (Number(abiertas?.[0]?.n) >= MAX_PENDIENTES) {
      res.status(409).json({ status: "error", message: `Ya tienes ${MAX_PENDIENTES} recargas en espera. Cancela alguna o espera a que se confirmen.` });
      return;
    }

    const vence = metodo === "codigo" ? `INTERVAL ${HORAS_CODIGO} HOUR` : `INTERVAL ${DIAS_VOUCHER} DAY`;
    // El código es UNIQUE: si por azar se repite, se intenta con otro.
    for (let intento = 0; intento < 5; intento++) {
      const codigo = metodo === "codigo" ? nuevoCodigo() : null;
      try {
        const [r]: any = await pool.query(
          `INSERT INTO RecargasPendientes (id_usuario, metodo, monto, codigo, foto, vence)
           VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), ${vence}))`,
          [id, metodo, monto, codigo, metodo === "voucher" ? foto : null],
        );
        const [filas] = await pool.query<RowDataPacket[]>(
          "SELECT id_recarga, metodo, monto, codigo, estado, vence, fecha FROM RecargasPendientes WHERE id_recarga = ?",
          [r.insertId],
        );
        res.status(201).json({
          status: "success",
          message: metodo === "codigo" ? "Código generado" : "Recibimos tu voucher",
          recarga: filas?.[0] ?? { id_recarga: r.insertId, metodo, monto, codigo, estado: "pendiente" },
        });
        return;
      } catch (e: any) {
        if (e?.code !== "ER_DUP_ENTRY" || metodo !== "codigo") throw e;
      }
    }
    throw new Error("No se pudo generar un código único");
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "No pudimos registrar tu recarga. Inténtalo de nuevo." });
  }
};

/** GET /api/deposit/pending: mis recargas en espera y las últimas resueltas (sin la foto). */
export const listarRecargas = async (req: Request, res: Response) => {
  try {
    const [filas] = await pool.query(
      `SELECT id_recarga, metodo, monto, codigo,
         CASE WHEN estado = 'pendiente' AND vence <= NOW() THEN 'vencida' ELSE estado END AS estado,
         vence, fecha
       FROM RecargasPendientes WHERE id_usuario = ?
       ORDER BY fecha DESC, id_recarga DESC LIMIT 20`,
      [uid(req)],
    );
    res.json({ status: "success", recargas: Array.isArray(filas) ? filas : [] });
  } catch (error) {
    res.status(500).json({ status: "error", message: "No pudimos cargar tus recargas" });
  }
};

/** DELETE /api/deposit/pending/:id: cancela una recarga mía que siga en espera. */
export const cancelarRecarga = async (req: Request, res: Response) => {
  const idRecarga = Number(req.params.id);
  if (!Number.isInteger(idRecarga) || idRecarga <= 0) {
    res.status(400).json({ status: "error", message: "Recarga no válida" });
    return;
  }
  try {
    const [r]: any = await pool.query(
      "UPDATE RecargasPendientes SET estado = 'cancelada', foto = NULL WHERE id_recarga = ? AND id_usuario = ? AND estado = 'pendiente'",
      [idRecarga, uid(req)],
    );
    if (!r?.affectedRows) {
      res.status(404).json({ status: "error", message: "Esa recarga no existe o ya no está en espera" });
      return;
    }
    res.json({ status: "success", message: "Recarga cancelada" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "No pudimos cancelar la recarga" });
  }
};
