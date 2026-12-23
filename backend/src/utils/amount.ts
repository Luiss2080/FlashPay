/** Monto máximo de una operación (S/). Evita desbordar DECIMAL(10,2) y errores 500. */
export const MONTO_MAXIMO = 100000;

/** Monto positivo y finito con hasta 2 decimales, hasta `maximo`; null si es inválido. */
export function parseAmount(value: unknown, maximo = MONTO_MAXIMO): number | null {
  const n = typeof value === "string" ? Number(value) : (value as number);
  if (typeof n !== "number" || !Number.isFinite(n) || n <= 0) return null;
  const redondeado = Math.round(n * 100) / 100;
  if (redondeado <= 0 || redondeado > maximo) return null;
  return redondeado;
}

/** Celular peruano: 9 dígitos que empiezan con 9 (se quitan espacios y guiones). Null si no sirve. */
export function parseCelular(value: unknown): string | null {
  const t = String(value ?? "").replace(/\D/g, "");
  return /^9\d{8}$/.test(t) ? t : null;
}
