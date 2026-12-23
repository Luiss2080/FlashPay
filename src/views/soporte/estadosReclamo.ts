import { Ionicons } from "@expo/vector-icons";

/** Cómo se muestra cada estado de un caso de soporte. */
export const ESTADOS: Record<string, { texto: string; clase: string; color: string; icono: keyof typeof Ionicons.glyphMap }> = {
  abierto: { texto: "Recibido", clase: "bg-ambar-suave", color: "#B45309", icono: "mail-unread-outline" },
  en_revision: { texto: "En revisión", clase: "bg-marca-suave", color: "#6D28D9", icono: "search-outline" },
  cerrado: { texto: "Resuelto", clase: "bg-exito-suave", color: "#15803D", icono: "checkmark-circle-outline" },
};

export const CATEGORIA_TEXTO: Record<string, string> = {
  consulta: "Consulta",
  reclamo: "Reclamo",
  sugerencia: "Sugerencia",
};

/** Pasos del seguimiento, en orden. */
export const PASOS = ["abierto", "en_revision", "cerrado"] as const;
