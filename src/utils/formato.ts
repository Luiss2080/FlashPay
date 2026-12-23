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

/** Grupo de una fecha para listas agrupadas: «Hoy», «Ayer», «Esta semana» o «diciembre 2026». */
export function grupoFecha(fecha: unknown, hoy = new Date()): string {
  const d = new Date(String(fecha ?? ""));
  if (Number.isNaN(d.getTime())) return "Sin fecha";
  const inicio = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dias = Math.round((inicio(hoy) - inicio(d)) / 86400000);
  if (dias <= 0) return "Hoy";
  if (dias === 1) return "Ayer";
  if (dias < 7) return "Esta semana";
  const mes = d.toLocaleDateString("es-PE", { month: "long", year: "numeric" });
  return mes.charAt(0).toUpperCase() + mes.slice(1);
}

/** Agrupa una lista ya ordenada por fecha, conservando el orden de los grupos. */
export function agruparPorFecha<T>(lista: T[], fechaDe: (x: T) => unknown, hoy = new Date()) {
  const grupos: { titulo: string; items: T[] }[] = [];
  for (const x of lista) {
    const titulo = grupoFecha(fechaDe(x), hoy);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.titulo === titulo) ultimo.items.push(x);
    else grupos.push({ titulo, items: [x] });
  }
  return grupos;
}

/** Máximo de una operación (el mismo que backend/src/utils/amount.ts). */
export const MONTO_MAXIMO = 100000;

/** Mensaje de error para el campo de monto, o undefined si está bien. */
export function errorMonto(texto: string, maximo = MONTO_MAXIMO): string | undefined {
  if (!texto.trim()) return "Escribe el monto";
  const n = leerMonto(texto);
  if (n === null) return "Escribe un monto válido";
  if (n > maximo) return `El máximo es ${soles(maximo)}`;
  return undefined;
}

/** Código de cliente o suministro: 4 a 30 letras, números o guiones (lo mismo valida el backend). */
export function errorCodigoCliente(codigo: string): string | undefined {
  const c = codigo.trim().replace(/\s+/g, "");
  if (!c) return "Escribe tu código o número de suministro";
  if (!/^[A-Za-z0-9-]{4,30}$/.test(c)) return "Usa de 4 a 30 letras o números";
  return undefined;
}
