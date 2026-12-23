import { Request, Response } from "express";
import { pool } from "../config/db";
import { uid } from "../middleware/auth";

/** Nombre legible de cada tipo de gasto. */
export const CATEGORIAS: Record<string, string> = {
  transferencia: "Envíos",
  pago: "Pagos con QR",
  recarga: "Recargas",
  servicio: "Servicios",
};

/** Lista de meses AAAA-MM desde hace `n - 1` meses hasta el actual. */
export function ultimosMeses(n: number, hoy = new Date()): string[] {
  const meses: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
    meses.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return meses;
}

/**
 * Arma el resumen a partir de filas { mes, tipo, gasto, ingreso }.
 * Gasto: lo que sale de la cuenta (envíos, pagos, recargas, servicios).
 * Ingreso: depósitos y lo que otros te envían.
 */
export function resumir(filas: any[], meses: string[], mesCategorias?: string) {
  const porMes = new Map(meses.map((m) => [m, { mes: m, gastos: 0, ingresos: 0 }]));
  const categorias = new Map<string, number>();
  for (const f of filas) {
    const m = porMes.get(String(f.mes));
    if (!m) continue;
    const gasto = Number(f.gasto) || 0;
    const ingreso = Number(f.ingreso) || 0;
    m.gastos += gasto;
    m.ingresos += ingreso;
    if (gasto > 0 && (!mesCategorias || f.mes === mesCategorias)) {
      categorias.set(f.tipo, (categorias.get(f.tipo) || 0) + gasto);
    }
  }
  const redondear = (n: number) => Math.round(n * 100) / 100;
  const lista = [...porMes.values()].map((m) => ({ ...m, gastos: redondear(m.gastos), ingresos: redondear(m.ingresos) }));
  const cats = [...categorias.entries()]
    .map(([tipo, total]) => ({ tipo, nombre: CATEGORIAS[tipo] || tipo, total: redondear(total) }))
    .sort((a, b) => b.total - a.total);
  const totalGastos = redondear(cats.reduce((s, c) => s + c.total, 0));
  return {
    meses: lista,
    categorias: cats.map((c) => ({ ...c, porcentaje: totalGastos ? Math.round((c.total / totalGastos) * 1000) / 10 : 0 })),
    total_gastos: totalGastos,
    total_ingresos: redondear(
      lista.filter((m) => !mesCategorias || m.mes === mesCategorias).reduce((s, m) => s + m.ingresos, 0),
    ),
  };
}

/** GET /api/stats?meses=6&mes=AAAA-MM  (mes opcional: categorías solo de ese mes) */
export const getStats = async (req: Request, res: Response) => {
  const id = uid(req);
  const n = Math.min(12, Math.max(1, Number(req.query.meses) || 6));
  const mes = typeof req.query.mes === "string" && /^\d{4}-\d{2}$/.test(req.query.mes) ? req.query.mes : undefined;
  const meses = ultimosMeses(n);
  try {
    const [filas] = await pool.query(
      `SELECT DATE_FORMAT(fecha, '%Y-%m') AS mes, tipo,
         SUM(CASE WHEN id_emisor = ? AND tipo <> 'ingreso' THEN monto ELSE 0 END) AS gasto,
         SUM(CASE WHEN (tipo = 'ingreso' AND id_receptor = ?) OR (id_receptor = ? AND id_emisor <> ?) THEN monto ELSE 0 END) AS ingreso
       FROM Transacciones
       WHERE (id_emisor = ? OR id_receptor = ?) AND fecha >= ?
       GROUP BY mes, tipo`,
      [id, id, id, id, id, id, `${meses[0]}-01`],
    );
    res.json({ status: "success", ...resumir(Array.isArray(filas) ? filas : [], meses, mes && meses.includes(mes) ? mes : undefined) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "No pudimos calcular tus estadísticas" });
  }
};
