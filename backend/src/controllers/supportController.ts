import { Request, Response } from "express";
import { pool } from "../config/db";
import { uid } from "../middleware/auth";

/** Tipos de mensaje que acepta soporte. */
export const CATEGORIAS_TICKET = ["consulta", "reclamo", "sugerencia"];

/** Crea un mensaje a soporte del usuario que inició sesión. */
export const createTicket = async (req: Request, res: Response) => {
  const asunto = typeof req.body.asunto === "string" ? req.body.asunto.trim() : "";
  const mensaje = typeof req.body.mensaje === "string" ? req.body.mensaje.trim() : "";
  const idTx = Number(req.body.id_transaccion);
  const categoria = CATEGORIAS_TICKET.includes(req.body.categoria) ? req.body.categoria : "consulta";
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
      "INSERT INTO TicketsSoporte (id_usuario, asunto, mensaje, id_transaccion, categoria) VALUES (?, ?, ?, ?, ?)",
      [uid(req), asunto, mensaje, Number.isInteger(idTx) && idTx > 0 ? idTx : null, categoria],
    );
    res.json({ status: "success", message: "Recibimos tu mensaje", id_ticket: r?.insertId ?? null });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "No se pudo enviar el mensaje" });
  }
};

/** GET /api/support: mis mensajes y reclamos con su estado, del más reciente al más antiguo. */
export const listTickets = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(
      `SELECT id_ticket, categoria, asunto, mensaje, id_transaccion, estado, respuesta, fecha, actualizado
       FROM TicketsSoporte WHERE id_usuario = ? ORDER BY fecha DESC, id_ticket DESC`,
      [uid(req)],
    );
    res.json({ status: "success", tickets: Array.isArray(rows) ? rows : [] });
  } catch (error) {
    res.status(500).json({ status: "error", message: "No pudimos cargar tus mensajes" });
  }
};

/** GET /api/support/:id: el detalle de uno de mis mensajes. */
export const getTicket = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ status: "error", message: "Mensaje inválido" });
    return;
  }
  try {
    const [rows]: any = await pool.query(
      `SELECT id_ticket, categoria, asunto, mensaje, id_transaccion, estado, respuesta, fecha, actualizado
       FROM TicketsSoporte WHERE id_ticket = ? AND id_usuario = ?`,
      [id, uid(req)],
    );
    if (!rows?.length) {
      res.status(404).json({ status: "error", message: "No encontramos ese mensaje" });
      return;
    }
    res.json({ status: "success", ticket: rows[0] });
  } catch (error) {
    res.status(500).json({ status: "error", message: "No pudimos cargar el mensaje" });
  }
};

/** POST /api/support/:id/close: el usuario da por resuelto su reclamo. */
export const closeTicket = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ status: "error", message: "Mensaje inválido" });
    return;
  }
  try {
    const [r]: any = await pool.query(
      "UPDATE TicketsSoporte SET estado = 'cerrado', actualizado = NOW() WHERE id_ticket = ? AND id_usuario = ? AND estado <> 'cerrado'",
      [id, uid(req)],
    );
    if (!r?.affectedRows) {
      res.status(404).json({ status: "error", message: "Ese mensaje no existe o ya está cerrado" });
      return;
    }
    res.json({ status: "success", message: "Marcamos tu mensaje como resuelto" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "No pudimos cerrar el mensaje" });
  }
};
