/** Monto en soles con dos decimales: 1234.5 → "S/ 1,234.50". Acepta números o textos. */
export function soles(monto: unknown): string {
  const n = typeof monto === "number" ? monto : parseFloat(String(monto ?? 0));
  const valor = Number.isFinite(n) ? n : 0;
  return `S/ ${valor.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Fecha corta: "22 dic 2026". Devuelve "" si la fecha no es válida. */
export function fechaCorta(fecha: unknown): string {
  const d = new Date(String(fecha ?? ""));
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" });
}

/** Fecha y hora: "22 dic 2026, 15:40". */
export function fechaHora(fecha: unknown): string {
  const d = new Date(String(fecha ?? ""));
  if (Number.isNaN(d.getTime())) return "";
  return `${fechaCorta(fecha)}, ${d.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}`;
}

/** Convierte lo que escribe el usuario en un monto válido o null (acepta coma decimal). */
export function leerMonto(texto: string): number | null {
  const limpio = texto.replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;
  const n = parseFloat(limpio);
  return n > 0 ? n : null;
}
