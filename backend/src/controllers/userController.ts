import { Request, Response } from "express";
import { pool } from "../config/db";
import { RowDataPacket } from "mysql2";
import { uid } from "../middleware/auth";
import { hashPassword, verifyPassword } from "../utils/auth";
import { passwordProblem } from "../utils/passwordRules";
import { parseCelular } from "../utils/amount";

export const updateProfile = async (req: Request, res: Response) => {
  const user_id = uid(req);
  const nombre = typeof req.body?.nombre === "string" ? req.body.nombre.trim().replace(/\s+/g, " ") : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const telefono = parseCelular(req.body?.telefono);

  // Mismas reglas que el registro.
  const problema =
    nombre.length < 3 || nombre.length > 100
      ? "Escribe tu nombre completo"
      : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 100
        ? "Escribe un correo válido"
        : !telefono
          ? "El celular debe tener 9 dígitos y empezar con 9"
          : null;
  if (problema) {
    res.status(400).json({ status: "error", message: problema });
    return;
  }

  try {
    await pool.query(
      "UPDATE Usuarios SET nombre = ?, email = ?, telefono = ? WHERE id_usuario = ?",
      [nombre, email, telefono, user_id],
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id_usuario, nombre, email, telefono, saldo FROM Usuarios WHERE id_usuario = ?",
      [user_id],
    );

    res.json({
      status: "success",
      message: "Perfil actualizado correctamente",
      user: rows[0],
    });
  } catch (error: any) {
    if (error?.code === "ER_DUP_ENTRY") {
      res.status(409).json({ status: "error", message: "Ese correo o celular ya está en uso por otra cuenta" });
      return;
    }
    console.error(error);
    res
      .status(500)
      .json({ status: "error", message: "Error al actualizar perfil" });
  }
};

export const updatePassword = async (req: Request, res: Response) => {
  const user_id = uid(req);
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    res
      .status(400)
      .json({ status: "error", message: "Faltan datos requeridos" });
    return;
  }

  const problem = passwordProblem(new_password);
  if (problem) {
    res.status(400).json({ status: "error", message: problem });
    return;
  }

  if (String(current_password) === String(new_password)) {
    res.status(400).json({
      status: "error",
      message: "La contraseña nueva debe ser distinta de la actual",
    });
    return;
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT password FROM Usuarios WHERE id_usuario = ?",
      [user_id],
    );

    if (rows.length === 0) {
      res
        .status(404)
        .json({ status: "error", message: "Usuario no encontrado" });
      return;
    }

    const user = rows[0];
    const check = await verifyPassword(
      String(current_password),
      String(user.password),
    );
    if (!check.ok) {
      res
        .status(401)
        .json({ status: "error", message: "Contraseña actual incorrecta" });
      return;
    }

    await pool.query("UPDATE Usuarios SET password = ? WHERE id_usuario = ?", [
      await hashPassword(String(new_password)),
      user_id,
    ]);

    res.json({ status: "success", message: "Contraseña actualizada" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ status: "error", message: "Error al cambiar contraseña" });
  }
};
