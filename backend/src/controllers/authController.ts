import { Request, Response } from "express";
import { pool } from "../config/db";
import { RowDataPacket } from "mysql2";
import { hashPassword, signToken, verifyPassword } from "../utils/auth";

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email ||
    !password
  ) {
    res.status(400).json({ status: "error", message: "Datos incompletos" });
    return;
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id_usuario, nombre, email, password, saldo FROM Usuarios WHERE email = ?",
      [email],
    );

    // Mismo mensaje para usuario inexistente y clave incorrecta (no revela cuentas).
    const invalid = () =>
      res
        .status(401)
        .json({ status: "error", message: "Credenciales incorrectas" });

    if (rows.length === 0) {
      invalid();
      return;
    }

    const user = rows[0];
    const check = await verifyPassword(password, String(user.password));
    if (!check.ok) {
      invalid();
      return;
    }

    // Upgrade-on-login: cuentas antiguas en texto plano se re-guardan con bcrypt.
    if (check.needsUpgrade) {
      await pool.query(
        "UPDATE Usuarios SET password = ? WHERE id_usuario = ?",
        [await hashPassword(password), user.id_usuario],
      );
    }

    const { password: _omit, ...userWithoutPassword } = user;
    res.json({
      status: "success",
      message: "Login exitoso",
      token: signToken(user.id_usuario),
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Error en el servidor" });
  }
};

const RESPUESTA_RECUPERAR =
  "Si el correo está registrado, nuestro equipo te escribirá para ayudarte a crear una nueva contraseña.";

/**
 * «Olvidé mi contraseña»: registra el pedido para soporte. Responde lo mismo
 * exista o no el correo, para no revelar qué cuentas hay.
 */
export const forgotPassword = async (req: Request, res: Response) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    res.status(400).json({ status: "error", message: "Escribe un correo válido" });
    return;
  }
  try {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT id_usuario FROM Usuarios WHERE email = ?", [email]);
    if (rows.length > 0) {
      await pool.query("INSERT INTO SolicitudesClave (id_usuario) VALUES (?)", [rows[0].id_usuario]);
    }
    res.json({ status: "success", message: RESPUESTA_RECUPERAR });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "No pudimos registrar tu pedido. Inténtalo más tarde." });
  }
};

/**
 * Registro de una cuenta nueva: nombre, celular (9 dígitos que empiezan con 9),
 * correo y contraseña de 8 o más caracteres con letras y números. Devuelve el
 * token, igual que el login, para entrar directo.
 */
export const register = async (req: Request, res: Response) => {
  const nombre = typeof req.body?.nombre === "string" ? req.body.nombre.trim().replace(/\s+/g, " ") : "";
  const telefono = String(req.body?.telefono ?? "").replace(/\D/g, "");
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  const error =
    nombre.length < 3 || nombre.length > 100
      ? "Escribe tu nombre completo"
      : !/^9\d{8}$/.test(telefono)
        ? "El celular debe tener 9 dígitos y empezar con 9"
        : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 100
          ? "Escribe un correo válido"
          : password.length < 8 || password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)
            ? "La contraseña debe tener al menos 8 caracteres, con letras y números"
            : null;
  if (error) {
    res.status(400).json({ status: "error", message: error });
    return;
  }

  try {
    const [existe] = await pool.query<RowDataPacket[]>(
      "SELECT email, telefono FROM Usuarios WHERE email = ? OR telefono = ?",
      [email, telefono],
    );
    if (existe.length > 0) {
      const mismoCorreo = existe.some((u) => u.email === email);
      res.status(409).json({
        status: "error",
        message: mismoCorreo ? "Ya hay una cuenta con ese correo" : "Ya hay una cuenta con ese celular",
      });
      return;
    }

    const [r]: any = await pool.query(
      "INSERT INTO Usuarios (nombre, telefono, email, password, saldo) VALUES (?, ?, ?, ?, 0)",
      [nombre, telefono, email, await hashPassword(password)],
    );
    const id = Number(r.insertId);
    await pool
      .query("INSERT INTO Notificaciones (id_usuario, titulo, mensaje, tipo) VALUES (?, ?, ?, 'info')", [
        id,
        "¡Bienvenido a FlashPay!",
        "Agrega saldo para empezar a enviar, cobrar con QR y pagar tus servicios.",
      ])
      .catch(() => undefined); // la bienvenida no debe impedir el registro

    res.status(201).json({
      status: "success",
      message: "Cuenta creada",
      token: signToken(id),
      user: { id_usuario: id, nombre, email, telefono, saldo: "0.00" },
    });
  } catch (e: any) {
    if (e?.code === "ER_DUP_ENTRY") {
      res.status(409).json({ status: "error", message: "Ya hay una cuenta con ese correo o celular" });
      return;
    }
    console.error(e);
    res.status(500).json({ status: "error", message: "Error en el servidor" });
  }
};
