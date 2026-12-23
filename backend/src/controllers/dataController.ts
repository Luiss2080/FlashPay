import { Request, Response } from "express";
import { pool } from "../config/db";
import { RowDataPacket } from "mysql2";
import { uid } from "../middleware/auth";

export const getServices = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query("SELECT * FROM Servicios");
    res.json({ status: "success", services: rows });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

export const getContacts = async (req: Request, res: Response) => {
  const userId = uid(req);
  try {
    const [rows] = await pool.query(
      `
      SELECT c.id_contacto, c.alias, u.nombre, u.telefono, u.email, u.id_usuario as contact_user_id 
      FROM Contactos c
      JOIN Usuarios u ON c.id_usuario_contacto = u.id_usuario
      WHERE c.id_usuario = ?`,
      [userId],
    );
    res.json({ status: "success", contacts: rows });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

export const addContact = async (req: Request, res: Response) => {
  const user_id = uid(req);
  const { contact_phone, contact_email, alias } = req.body;
  if ( (!contact_phone && !contact_email)) {
    res.status(400).json({ status: "error", message: "Datos incompletos" });
    return;
  }

  try {
    let where = "";
    let val = "";
    if (contact_phone) {
      where = "telefono = ?";
      val = contact_phone;
    } else {
      where = "email = ?";
      val = contact_email;
    }

    const [users] = await pool.query<RowDataPacket[]>(
      `SELECT id_usuario, nombre FROM Usuarios WHERE ${where}`,
      [val],
    );

    if (users.length === 0) {
      res
        .status(404)
        .json({ status: "error", message: "Usuario contacto no encontrado" });
      return;
    }

    const contactUser = users[0];
    if (contactUser.id_usuario == user_id) {
      res
        .status(400)
        .json({ status: "error", message: "No puedes agregarte a ti mismo" });
      return;
    }

    const aliasNuevo = typeof alias === "string" ? alias.trim().slice(0, 60) : "";

    // Sin alias (p. ej., al guardar tras una transferencia) se conserva el que ya tenía.
    await pool.query(
      `
        INSERT INTO Contactos (id_usuario, id_usuario_contacto, alias) VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE alias = ${aliasNuevo ? "?" : "alias"}`,
      aliasNuevo
        ? [user_id, contactUser.id_usuario, aliasNuevo, aliasNuevo]
        : [user_id, contactUser.id_usuario, contactUser.nombre],
    );

    res.json({ status: "success", message: "Contacto agregado" });
  } catch (error) {
    res
      .status(500)
      .json({ status: "error", message: "Error al agregar contacto" });
  }
};

export const deleteContact = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ status: "error", message: "Contacto inválido" });
    return;
  }
  try {
    const [r]: any = await pool.query("DELETE FROM Contactos WHERE id_contacto = ? AND id_usuario = ?", [id, uid(req)]);
    if (!r?.affectedRows) {
      res.status(404).json({ status: "error", message: "No encontramos ese contacto" });
      return;
    }
    res.json({ status: "success", message: "Contacto eliminado" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error al eliminar contacto" });
  }
};

/** GET /api/contacts/frequent: a quién le envías más seguido (máx. 6). */
export const getFrequentContacts = async (req: Request, res: Response) => {
  const userId = uid(req);
  try {
    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.telefono, COUNT(*) AS veces, SUM(t.monto) AS total, MAX(t.fecha) AS ultima
       FROM Transacciones t JOIN Usuarios u ON u.id_usuario = t.id_receptor
       WHERE t.id_emisor = ? AND t.id_receptor <> ? AND t.tipo IN ('transferencia', 'pago')
       GROUP BY u.id_usuario, u.nombre, u.telefono
       ORDER BY veces DESC, ultima DESC
       LIMIT 6`,
      [userId, userId],
    );
    res.json({ status: "success", frequent: Array.isArray(rows) ? rows : [] });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

/** GET /api/transactions?limite=200: el historial completo (Inicio solo trae los 5 últimos). */
export const getTransactions = async (req: Request, res: Response) => {
  const userId = uid(req);
  const limite = Math.min(500, Math.max(1, Number(req.query.limite) || 200));
  try {
    const [rows] = await pool.query(
      `SELECT t.*,
         CASE WHEN t.id_emisor = ? AND t.tipo <> 'ingreso' THEN 'egreso' ELSE 'ingreso' END AS direccion,
         CASE WHEN t.id_emisor = ? THEN (SELECT nombre FROM Usuarios WHERE id_usuario = t.id_receptor)
              ELSE (SELECT nombre FROM Usuarios WHERE id_usuario = t.id_emisor) END AS otro_usuario_nombre
       FROM Transacciones t
       WHERE t.id_emisor = ? OR t.id_receptor = ?
       ORDER BY t.fecha DESC, t.id_transaccion DESC
       LIMIT ?`,
      [userId, userId, userId, userId, limite],
    );
    res.json({ status: "success", transactions: Array.isArray(rows) ? rows : [] });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};

export const resolveQR = async (req: Request, res: Response) => {
  const code = req.query.code;
  if (!code) {
    res.status(400).json({ status: "error" });
    return;
  }
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id_usuario FROM QR_Pagos WHERE codigo_qr = ?",
      [code],
    );
    if (rows.length > 0) {
      const userId = rows[0].id_usuario;
      const [users] = await pool.query<RowDataPacket[]>(
        "SELECT nombre, telefono, email FROM Usuarios WHERE id_usuario = ?",
        [userId],
      );
      if (users.length > 0) {
        res.json({ status: "success", data: users[0] });
        return;
      }
    }
    res.status(404).json({ status: "error", message: "QR no encontrado" });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
};
