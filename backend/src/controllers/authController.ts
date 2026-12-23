import { Request, Response } from "express";
import { pool } from "../config/db";
import { RowDataPacket } from "mysql2";
import { hashPassword, signToken, verifyPassword } from "../utils/auth";
import { passwordProblem } from "../utils/passwordRules";
import { frenoIp, frenoLogin, textoEspera } from "../utils/intentos";

const ipDe = (req: Request) => String(req.ip || req.socket?.remoteAddress || "desconocida");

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

  // Freno de fuerza bruta: 5 fallos por correo y 20 por IP cada 15 minutos.
  const claveCorreo = `login:${email.trim().toLowerCase()}`;
  const claveIp = `ip:${ipDe(req)}`;
  const espera = Math.max(frenoLogin.espera(claveCorreo), frenoIp.espera(claveIp));
  if (espera > 0) {
    res.setHeader("Retry-After", String(espera));
    res.status(429).json({
      status: "error",
      message: `Demasiados intentos fallidos. Espera ${textoEspera(espera)} o recupera tu contraseña.`,
      espera,
    });
    return;
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id_usuario, nombre, email, telefono, password, saldo FROM Usuarios WHERE email = ?",
      [email.trim()],
    );

    // Mismo mensaje para usuario inexistente y clave incorrecta (no revela cuentas).
    const invalid = () => {
      frenoLogin.fallo(claveCorreo);
      frenoIp.fallo(claveIp);
      res
        .status(401)
        .json({ status: "error", message: "Credenciales incorrectas" });
    };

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

    frenoLogin.limpiar(claveCorreo);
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
          : passwordProblem(password)?.replace("contraseña nueva", "contraseña") ?? null;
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
