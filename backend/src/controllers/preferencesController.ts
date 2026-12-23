import { Request, Response } from "express";
import { pool } from "../config/db";
import { uid } from "../middleware/auth";
import {
  LIMITE_MAXIMO,
  LIMITE_MINIMO,
  guardarPreferencias,
  leerPreferencias,
  notificar,
  validarCambios,
} from "../utils/preferencias";

/** GET /api/user/preferences */
export const getPreferences = async (req: Request, res: Response) => {
  try {
    const preferencias = await leerPreferencias(pool, uid(req));
    res.json({ status: "success", preferencias, rango_limites: { minimo: LIMITE_MINIMO, maximo: LIMITE_MAXIMO } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "No pudimos leer tus preferencias" });
  }
};

/** PUT /api/user/preferences: cambio parcial (solo los campos enviados). */
export const updatePreferences = async (req: Request, res: Response) => {
  const resultado = validarCambios(req.body);
  if ("error" in resultado) {
    res.status(400).json({ status: "error", message: resultado.error });
    return;
  }
  const id = uid(req);
  try {
    await guardarPreferencias(pool, id, resultado.cambios);
    if (resultado.cambios.pagos_pausados !== undefined) {
      await notificar(
        pool,
        id,
        "seguridad",
        resultado.cambios.pagos_pausados ? "Pagos pausados" : "Pagos reactivados",
        resultado.cambios.pagos_pausados
          ? "Nadie puede enviar ni pagar con tu cuenta hasta que los reactives."
          : "Ya puedes volver a enviar dinero y pagar con tu cuenta.",
      );
    }
    const preferencias = await leerPreferencias(pool, id);
    res.json({ status: "success", message: "Preferencias guardadas", preferencias });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "No pudimos guardar tus preferencias" });
  }
};

/** GET /api/user/limits: los límites reales guardados (antes eran fijos). */
export const getLimits = async (req: Request, res: Response) => {
  try {
    const p = await leerPreferencias(pool, uid(req));
    res.json({
      status: "success",
      limits: { daily_transfer: p.limite_envio_diario, daily_service: p.limite_servicios_diario },
      pagos_pausados: p.pagos_pausados,
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: "No pudimos leer tus límites" });
  }
};

/** POST /api/user/limits: { daily_transfer, daily_service } */
export const setLimits = async (req: Request, res: Response) => {
  const resultado = validarCambios({
    limite_envio_diario: req.body?.daily_transfer,
    limite_servicios_diario: req.body?.daily_service,
  });
  if ("error" in resultado) {
    res.status(400).json({ status: "error", message: resultado.error });
    return;
  }
  try {
    await guardarPreferencias(pool, uid(req), resultado.cambios);
    res.json({ status: "success", message: "Límites actualizados" });
  } catch (error) {
    res.status(500).json({ status: "error", message: "No pudimos guardar tus límites" });
  }
};
