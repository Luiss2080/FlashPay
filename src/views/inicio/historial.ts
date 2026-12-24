import { fechaHora, soles } from "../../utils/formato";

/** Opciones de filtro, tipo y orden del historial, y los textos para compartir. */

export const POR_PAGINA = 40;

export type Filtro = "all" | "ingreso" | "egreso";

export const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: "all", texto: "Todos" },
  { valor: "ingreso", texto: "Ingresos" },
  { valor: "egreso", texto: "Egresos" },
];

export type Tipo = "todos" | "transferencia" | "pago" | "recarga" | "servicio" | "ingreso";
export const TIPOS: { valor: Tipo; texto: string }[] = [
  { valor: "todos", texto: "Cualquier tipo" },
  { valor: "transferencia", texto: "Envíos" },
  { valor: "pago", texto: "Pagos QR" },
  { valor: "servicio", texto: "Servicios" },
  { valor: "recarga", texto: "Recargas" },
  { valor: "ingreso", texto: "Depósitos" },
];

export type Orden = "recientes" | "antiguos" | "mayor" | "menor";
export const ORDENES: { valor: Orden; texto: string; icono: "arrow-down-outline" | "arrow-up-outline" | "trending-up-outline" | "trending-down-outline" }[] = [
  { valor: "recientes", texto: "Más recientes primero", icono: "arrow-down-outline" },
  { valor: "antiguos", texto: "Más antiguos primero", icono: "arrow-up-outline" },
  { valor: "mayor", texto: "Mayor monto primero", icono: "trending-up-outline" },
  { valor: "menor", texto: "Menor monto primero", icono: "trending-down-outline" },
];

/** Filtra por dirección, tipo y búsqueda, y ordena según el orden elegido. */
export const filtrarYOrdenar = (movimientos: any[], filtro: Filtro, tipo: Tipo, orden: Orden, busqueda: string) => {
  const q = busqueda.trim().toLowerCase();
  const lista = movimientos.filter(
    (t) =>
      (filtro === "all" || t.direccion === filtro) &&
      (tipo === "todos" || t.tipo === tipo) &&
      (!q ||
        (t.otro_usuario_nombre || "FlashPay").toLowerCase().includes(q) ||
        String(t.descripcion || "").toLowerCase().includes(q) ||
        String(t.tipo || "").toLowerCase().includes(q)),
  );
  const monto = (t: any) => parseFloat(t.monto) || 0;
  const fecha = (t: any) => new Date(t.fecha).getTime() || 0;
  const comparar: Record<Orden, (a: any, b: any) => number> = {
    recientes: (a, b) => fecha(b) - fecha(a),
    antiguos: (a, b) => fecha(a) - fecha(b),
    mayor: (a, b) => monto(b) - monto(a),
    menor: (a, b) => monto(a) - monto(b),
  };
  return [...lista].sort(comparar[orden]);
};

/** Suma de ingresos y egresos de la lista. */
export const sumarTotales = (lista: any[]) => {
  let ingresos = 0;
  let egresos = 0;
  for (const t of lista) {
    const n = parseFloat(t.monto) || 0;
    if (t.direccion === "ingreso") ingresos += n;
    else egresos += n;
  }
  return { ingresos, egresos };
};

/** Texto de la constancia de un movimiento. */
export const textoConstancia = (t: any) => {
  const egreso = t.direccion === "egreso";
  const otro = t.otro_usuario_nombre || "FlashPay";
  return [
    "Constancia de operación · FlashPay",
    `Origen: ${egreso ? "Tú" : otro}`,
    `Destino: ${egreso ? otro : "Tú"}`,
    `Monto: ${soles(t.monto)}`,
    `Fecha: ${fechaHora(t.fecha)}`,
    `N.º de operación: ${t.id_transaccion}`,
  ].join("\n");
};

/** Texto del resumen de la lista filtrada (hasta 20 movimientos). */
export const textoResumen = (lista: any[], totales: { ingresos: number; egresos: number }) =>
  [
    "Resumen de movimientos · FlashPay",
    `Movimientos: ${lista.length}`,
    `Ingresos: ${soles(totales.ingresos)}`,
    `Egresos: ${soles(totales.egresos)}`,
    "",
    ...lista.slice(0, 20).map(
      (t) => `${fechaHora(t.fecha)} · ${t.otro_usuario_nombre || "FlashPay"} · ${t.direccion === "ingreso" ? "+" : "-"}${soles(t.monto)}`,
    ),
  ].join("\n");
