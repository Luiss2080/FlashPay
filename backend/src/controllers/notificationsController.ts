import { Request, Response } from "express";
import { pool } from "../config/db";
import { uid } from "../middleware/auth";

const idValido = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

/** GET /api/notifications: las últimas 50 y cuántas faltan leer. Ya no las marca solas. */
export const getNotifications = async (req: Request, res: Response) => {
  const userId = uid(req);
  try {
    const [rows] = await pool.query(
      "SELECT * FROM Notificaciones WHERE id_usuario = ? ORDER BY fecha DESC, id_notificacion DESC LIMIT 50",
      [userId],
    );
    const lista = Array.isArray(rows) ? rows : [];
    const sinLeer = lista.filter((n: any) => !Number(n.leido)).length;
    res.json({ status: "success", notifications: lista, sin_leer: sinLeer });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

/** GET /api/notifications/unread-count: para el globo de la campana. */
export const unreadCount = async (req: Request, res: Response) => {
  try {
    const [rows]: any = await pool.query(
      "SELECT COUNT(*) AS total FROM Notificaciones WHERE id_usuario = ? AND leido = 0",
      [uid(req)],
    );
    res.json({ status: "success", sin_leer: Number(rows?.[0]?.total) || 0 });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

/** POST /api/notifications/:id/read  { leido?: boolean } (por defecto true). */
export const markRead = async (req: Request, res: Response) => {
  const id = idValido(req.params.id);
  if (!id) {
    res.status(400).json({ status: "error", message: "Notificación inválida" });
    return;
  }
  const leido = req.body?.leido === false ? 0 : 1;
  try {
    const [r]: any = await pool.query(
      "UPDATE Notificaciones SET leido = ? WHERE id_notificacion = ? AND id_usuario = ?",
      [leido, id, uid(req)],
    );
    if (!r?.affectedRows) {
      res.status(404).json({ status: "error", message: "No encontramos esa notificación" });
      return;
    }
    res.json({ status: "success" });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

/** POST /api/notifications/read-all */
export const markAllRead = async (req: Request, res: Response) => {
  try {
    const [r]: any = await pool.query(
      "UPDATE Notificaciones SET leido = 1 WHERE id_usuario = ? AND leido = 0",
      [uid(req)],
    );
    res.json({ status: "success", marcadas: r?.affectedRows ?? 0 });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

/** DELETE /api/notifications/:id (la app espera unos segundos para poder deshacer). */
export const deleteNotification = async (req: Request, res: Response) => {
  const id = idValido(req.params.id);
  if (!id) {
    res.status(400).json({ status: "error", message: "Notificación inválida" });
    return;
  }
  try {
    const [r]: any = await pool.query(
      "DELETE FROM Notificaciones WHERE id_notificacion = ? AND id_usuario = ?",
      [id, uid(req)],
    );
    if (!r?.affectedRows) {
      res.status(404).json({ status: "error", message: "No encontramos esa notificación" });
      return;
    }
    res.json({ status: "success" });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};
