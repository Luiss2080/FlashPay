/** Recargas de saldo: topes y estados (los mismos del backend: recargasController y deposit). */
import type { Ionicons } from "@expo/vector-icons";

export const DEPOSITO_MAXIMO = 2000;
export const DEPOSITO_DIARIO = 5000;

export type EstadoRecarga = "pendiente" | "acreditada" | "rechazada" | "cancelada" | "vencida";

export const ESTADOS_RECARGA: Record<EstadoRecarga, { texto: string; icono: keyof typeof Ionicons.glyphMap; clase: string }> = {
  pendiente: { texto: "En espera", icono: "time-outline", clase: "bg-ambar-suave text-ambar-oscuro" },
  acreditada: { texto: "Acreditada", icono: "checkmark-circle-outline", clase: "bg-exito-suave text-exito" },
  rechazada: { texto: "Rechazada", icono: "close-circle-outline", clase: "bg-peligro-suave text-peligro" },
  cancelada: { texto: "Cancelada", icono: "remove-circle-outline", clase: "bg-linea text-gris" },
  vencida: { texto: "Vencida", icono: "hourglass-outline", clase: "bg-linea text-gris" },
};

export const estadoRecarga = (estado: string) => ESTADOS_RECARGA[estado as EstadoRecarga] ?? ESTADOS_RECARGA.pendiente;

/** «12345678» → «1234 5678», para leerlo y dictarlo mejor. */
export const formatoCodigoPago = (codigo: string) => String(codigo ?? "").replace(/\D/g, "").replace(/(\d{4})(?=\d)/, "$1 ");

/** Foto del voucher para enviar: data URI de imagen (en web ya viene así; en el teléfono se arma con base64). */
export function fotoParaEnviar(asset: { uri?: string; base64?: string | null; mimeType?: string | null }): string | null {
  if (asset.base64) return `data:${asset.mimeType || "image/jpeg"};base64,${asset.base64}`;
  if (asset.uri && /^data:image\/(jpeg|jpg|png|webp);base64,/.test(asset.uri)) return asset.uri;
  return null;
}
