import { Request, Response } from "express";
import { createHmac, randomInt, timingSafeEqual } from "crypto";
import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { getJwtSecret, hashPassword } from "../utils/auth";
import { passwordProblem } from "../utils/passwordRules";
import { crearFreno, frenoLogin, textoEspera } from "../utils/intentos";

export const MINUTOS_VIGENCIA = 15;
export const MAX_INTENTOS = 5;
/** Segundos mínimos entre dos códigos para la misma cuenta. */
export const ESPERA_REENVIO = 60;

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SEIS_DIGITOS = /^\d{6}$/;
const MENSAJE_ENVIADO = `Si el correo está registrado, te enviamos un código de 6 dígitos. Vence en ${MINUTOS_VIGENCIA} minutos.`;
const MENSAJE_INVALIDO = "El código no es válido o ya venció. Pide uno nuevo.";

/** Pedidos de código por IP: 10 cada 15 minutos (evita usar el servicio para molestar). */
export const frenoPedidos = crearFreno(10, 15 * 60_000);

/** Hash del código atado a la cuenta (HMAC-SHA256 con el secreto del servidor): el código nunca se guarda. */
export const hashCodigo = (idUsuario: number, codigo: string) =>
  createHmac("sha256", getJwtSecret()).update(`${idUsuario}:${codigo}`).digest("hex");

const iguales = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const correoDe = (v: unknown) => (typeof v === "string" ? v.trim().toLowerCase() : "");
const enProduccion = () => process.env.NODE_ENV === "production";

type Comprobacion = { error: { status: number; message: string } } | { registro: RowDataPacket };

/** Comprueba el código vigente: suma un intento si falla y lo anula al llegar al máximo. */
async function comprobar(email: string, codigo: string): Promise<Comprobacion> {
  const [filas] = await pool.query<RowDataPacket[]>(
    `SELECT r.id, r.id_usuario, r.codigo_hash, r.intentos FROM RecuperacionesClave r
     JOIN Usuarios u ON u.id_usuario = r.id_usuario
     WHERE u.email = ? AND r.usado IS NULL AND r.vence > NOW() ORDER BY r.id DESC LIMIT 1`,
    [email],
  );
  const r = filas?.[0];
  if (!r || Number(r.intentos) >= MAX_INTENTOS) return { error: { status: 400, message: MENSAJE_INVALIDO } };
  if (iguales(hashCodigo(Number(r.id_usuario), codigo), String(r.codigo_hash))) return { registro: r };
  const intentos = Number(r.intentos) + 1;
  if (intentos >= MAX_INTENTOS) {
    await pool.query("UPDATE RecuperacionesClave SET intentos = ?, usado = NOW() WHERE id = ?", [intentos, r.id]);
    return { error: { status: 429, message: "Superaste los intentos permitidos. Pide un código nuevo." } };
  }
  await pool.query("UPDATE RecuperacionesClave SET intentos = ? WHERE id = ?", [intentos, r.id]);
  const quedan = MAX_INTENTOS - intentos;
  return { error: { status: 400, message: `El código no coincide. Te queda${quedan === 1 ? "" : "n"} ${quedan} intento${quedan === 1 ? "" : "s"}.` } };
}

function validarCodigo(b: any): { error: string } | { email: string; codigo: string } {
  const email = correoDe(b?.email);
  const codigo = typeof b?.codigo === "string" ? b.codigo.trim() : "";
  if (!CORREO.test(email) || !SEIS_DIGITOS.test(codigo)) return { error: "Escribe tu correo y el código de 6 dígitos" };
  return { email, codigo };
}

const fallo = (res: Response, e: unknown) => {
  if (process.env.NODE_ENV !== "test") console.error(e);
  res.status(500).json({ status: "error", message: "Error del servidor. Inténtalo más tarde." });
};

/** POST /auth/forgot-password { email }: responde lo mismo exista o no la cuenta. */
export const pedirCodigo = async (req: Request, res: Response) => {
  const email = correoDe(req.body?.email);
  if (!CORREO.test(email)) {
    res.status(400).json({ status: "error", message: "Escribe un correo válido" });
    return;
  }
  const claveIp = `recuperar:${req.ip}`;
  const espera = frenoPedidos.espera(claveIp);
  if (espera > 0) {
    res.status(429).json({ status: "error", message: `Pediste muchos códigos. Espera ${textoEspera(espera)}.` });
    return;
  }
  frenoPedidos.fallo(claveIp);
  const respuesta = { status: "success", message: MENSAJE_ENVIADO, minutos: MINUTOS_VIGENCIA };
  try {
    const [u] = await pool.query<RowDataPacket[]>("SELECT id_usuario FROM Usuarios WHERE email = ? LIMIT 1", [email]);
    if (!u?.[0]) {
      res.json(respuesta);
      return;
    }
    const id = Number(u[0].id_usuario);
    const [reciente] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM RecuperacionesClave WHERE id_usuario = ? AND fecha > DATE_SUB(NOW(), INTERVAL ? SECOND) LIMIT 1",
      [id, ESPERA_REENVIO],
    );
    // Un código por minuto: si ya se pidió uno, se responde igual sin crear otro.
    if (reciente?.[0]) {
      res.json(respuesta);
      return;
    }
    const codigo = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await pool.query("UPDATE RecuperacionesClave SET usado = NOW() WHERE id_usuario = ? AND usado IS NULL", [id]);
    await pool.query(
      "INSERT INTO RecuperacionesClave (id_usuario, codigo_hash, vence) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))",
      [id, hashCodigo(id, codigo), MINUTOS_VIGENCIA],
    );
    if (enProduccion()) {
      // Aquí va el envío por correo cuando haya un servicio contratado (SMTP o similar).
      res.json(respuesta);
      return;
    }
    // Sin servicio de correo: en desarrollo el código se ve en la consola y en la respuesta.
    if (process.env.NODE_ENV !== "test") console.log(`[recuperar] Código para ${email}: ${codigo} (vence en ${MINUTOS_VIGENCIA} min)`);
    res.json({ ...respuesta, codigo_dev: codigo });
  } catch (e) {
    fallo(res, e);
  }
};

/** POST /auth/verify-code { email, codigo }: comprueba sin gastar el código (cuenta los fallos). */
export const verificarCodigo = async (req: Request, res: Response) => {
  const v = validarCodigo(req.body);
  if ("error" in v) {
    res.status(400).json({ status: "error", message: v.error });
    return;
  }
  try {
    const r = await comprobar(v.email, v.codigo);
    if ("error" in r) {
      res.status(r.error.status).json({ status: "error", message: r.error.message });
      return;
    }
    res.json({ status: "success", message: "Código correcto" });
  } catch (e) {
    fallo(res, e);
  }
};

/** POST /auth/reset-password { email, codigo, nueva }: fija la contraseña nueva y gasta el código. */
export const restablecerClave = async (req: Request, res: Response) => {
  const v = validarCodigo(req.body);
  if ("error" in v) {
    res.status(400).json({ status: "error", message: v.error });
    return;
  }
  const problema = passwordProblem(req.body?.nueva);
  if (problema) {
    res.status(400).json({ status: "error", message: problema });
    return;
  }
  try {
    const r = await comprobar(v.email, v.codigo);
    if ("error" in r) {
      res.status(r.error.status).json({ status: "error", message: r.error.message });
      return;
    }
    const id = Number(r.registro.id_usuario);
    await pool.query("UPDATE Usuarios SET password = ? WHERE id_usuario = ?", [await hashPassword(req.body.nueva), id]);
    await pool.query("UPDATE RecuperacionesClave SET usado = NOW() WHERE id_usuario = ? AND usado IS NULL", [id]);
    frenoLogin.limpiar(`login:${v.email}`);
    await pool
      .query("INSERT INTO Notificaciones (id_usuario, titulo, mensaje, tipo) VALUES (?, ?, ?, 'seguridad')", [
        id,
        "Cambiaste tu contraseña",
        "Si no fuiste tú, escríbenos desde Ayuda de inmediato.",
      ])
      .catch(() => undefined);
    res.json({ status: "success", message: "Contraseña restablecida. Ya puedes iniciar sesión." });
  } catch (e) {
    fallo(res, e);
  }
};
