/** Preferencias de la cuenta (tabla PreferenciasUsuario) y reglas que las hacen cumplir. */

export type Preferencias = {
  avisos_movimientos: boolean;
  avisos_promos: boolean;
  avisos_seguridad: boolean;
  ocultar_saldo: boolean;
  limite_envio_diario: number;
  limite_servicios_diario: number;
  pagos_pausados: boolean;
};

export const PREFERENCIAS_POR_DEFECTO: Preferencias = {
  avisos_movimientos: true,
  avisos_promos: true,
  avisos_seguridad: true,
  ocultar_saldo: false,
  limite_envio_diario: 500,
  limite_servicios_diario: 1000,
  pagos_pausados: false,
};

/** Rango permitido para los límites diarios. */
export const LIMITE_MINIMO = 50;
export const LIMITE_MAXIMO = 5000;

type Consulta = { query: (sql: string, params?: unknown[]) => Promise<any> };

const BOOLEANAS = ["avisos_movimientos", "avisos_promos", "avisos_seguridad", "ocultar_saldo", "pagos_pausados"] as const;
const NUMERICAS = ["limite_envio_diario", "limite_servicios_diario"] as const;

/** Convierte la fila de MySQL (0/1, DECIMAL como texto) en preferencias completas. */
export function normalizar(fila: any): Preferencias {
  const p = { ...PREFERENCIAS_POR_DEFECTO };
  if (!fila || typeof fila !== "object") return p;
  for (const k of BOOLEANAS) if (fila[k] !== undefined && fila[k] !== null) p[k] = Boolean(Number(fila[k]));
  for (const k of NUMERICAS) {
    const n = Number(fila[k]);
    if (Number.isFinite(n) && n > 0) p[k] = n;
  }
  return p;
}

export async function leerPreferencias(q: Consulta, idUsuario: number): Promise<Preferencias> {
  const [filas] = await q.query("SELECT * FROM PreferenciasUsuario WHERE id_usuario = ?", [idUsuario]);
  return normalizar(Array.isArray(filas) ? filas[0] : undefined);
}

/**
 * Valida un cambio parcial. Devuelve el mensaje de error o los campos a guardar.
 */
export function validarCambios(cuerpo: any): { error: string } | { cambios: Partial<Preferencias> } {
  const cambios: Partial<Preferencias> = {};
  if (!cuerpo || typeof cuerpo !== "object") return { error: "Datos inválidos" };
  for (const k of BOOLEANAS) {
    if (cuerpo[k] === undefined) continue;
    if (typeof cuerpo[k] !== "boolean") return { error: `«${k}» debe ser sí o no` };
    (cambios as any)[k] = cuerpo[k];
  }
  for (const k of NUMERICAS) {
    if (cuerpo[k] === undefined) continue;
    const n = Number(cuerpo[k]);
    if (!Number.isFinite(n) || n < LIMITE_MINIMO || n > LIMITE_MAXIMO) {
      return { error: `El límite debe estar entre S/ ${LIMITE_MINIMO} y S/ ${LIMITE_MAXIMO}` };
    }
    (cambios as any)[k] = Math.round(n * 100) / 100;
  }
  if (Object.keys(cambios).length === 0) return { error: "No hay cambios para guardar" };
  return { cambios };
}

export async function guardarPreferencias(q: Consulta, idUsuario: number, cambios: Partial<Preferencias>) {
  const columnas = Object.keys(cambios);
  const valores = columnas.map((c) => (cambios as any)[c]);
  await q.query(
    `INSERT INTO PreferenciasUsuario (id_usuario, ${columnas.join(", ")}) VALUES (?, ${columnas.map(() => "?").join(", ")})
     ON DUPLICATE KEY UPDATE ${columnas.map((c) => `${c} = VALUES(${c})`).join(", ")}`,
    [idUsuario, ...valores],
  );
}

/**
 * Antes de sacar dinero: los pagos no deben estar pausados y lo gastado hoy
 * más este monto no puede pasar el límite diario del tipo de operación.
 */
export async function controlarGasto(
  q: Consulta,
  idUsuario: number,
  monto: number,
  clase: "envio" | "servicios",
) {
  const pref = await leerPreferencias(q, idUsuario);
  if (pref.pagos_pausados) {
    throw new Error("Tus pagos están pausados. Reactívalos en Perfil > Límites y bloqueo");
  }
  const tipos = clase === "envio" ? "('transferencia', 'pago')" : "('servicio', 'recarga')";
  const [filas] = await q.query(
    `SELECT COALESCE(SUM(monto), 0) AS total FROM Transacciones
     WHERE id_emisor = ? AND tipo IN ${tipos} AND fecha >= CURDATE()`,
    [idUsuario],
  );
  const hoy = Number(Array.isArray(filas) ? filas[0]?.total : 0) || 0;
  const limite = clase === "envio" ? pref.limite_envio_diario : pref.limite_servicios_diario;
  if (hoy + monto > limite + 1e-9) {
    const queda = Math.max(0, limite - hoy).toFixed(2);
    throw new Error(`Superas tu límite diario de S/ ${limite.toFixed(2)}. Hoy te quedan S/ ${queda}`);
  }
}

/** Crea una notificación si el usuario tiene activos los avisos de ese tipo. */
export async function notificar(
  q: Consulta,
  idUsuario: number,
  tipo: "transaccion" | "promo" | "seguridad",
  titulo: string,
  mensaje: string,
) {
  const pref = await leerPreferencias(q, idUsuario);
  const activo =
    tipo === "transaccion" ? pref.avisos_movimientos : tipo === "promo" ? pref.avisos_promos : pref.avisos_seguridad;
  if (!activo) return false;
  await q.query("INSERT INTO Notificaciones (id_usuario, titulo, mensaje, tipo) VALUES (?, ?, ?, ?)", [
    idUsuario,
    titulo.slice(0, 100),
    mensaje,
    tipo,
  ]);
  return true;
}
