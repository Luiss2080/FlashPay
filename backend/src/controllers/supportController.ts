import { Request, Response } from "express";
import { pool } from "../config/db";
import { uid } from "../middleware/auth";

/** Crea un mensaje a soporte del usuario que inició sesión. */
export const createTicket = async (req: Request, res: Response) => {
  const asunto = typeof req.body.asunto === "string" ? req.body.asunto.trim() : "";
  const mensaje = typeof req.body.mensaje === "string" ? req.body.mensaje.trim() : "";
  const idTx = Number(req.body.id_transaccion);
  if (asunto.length < 5 || asunto.length > 120) {
    res.status(400).json({ status: "error", message: "El asunto debe tener entre 5 y 120 caracteres" });
    return;
  }
  if (mensaje.length < 10 || mensaje.length > 2000) {
    res.status(400).json({ status: "error", message: "Cuéntanos el problema en 10 a 2000 caracteres" });
    return;
  }
  try {
    const [r]: any = await pool.query(
      "INSERT INTO TicketsSoporte (id_usuario, asunto, mensaje, id_transaccion) VALUES (?, ?, ?, ?)",
      [uid(req), asunto, mensaje, Number.isInteger(idTx) && idTx > 0 ? idTx : null],
    );
    res.json({ status: "success", message: "Recibimos tu mensaje", id_ticket: r?.insertId ?? null });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "No se pudo enviar el mensaje" });
  }
};
