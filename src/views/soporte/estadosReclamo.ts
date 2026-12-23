import type { Ionicons } from "@expo/vector-icons";
import type { ColorTema } from "../../ui/paletas";

/** Cómo se muestra cada estado de un caso de soporte (el color es del tema: paleta[color]). */
export const ESTADOS: Record<string, { texto: string; clase: string; color: ColorTema; icono: keyof typeof Ionicons.glyphMap }> = {
  abierto: { texto: "Recibido", clase: "bg-ambar-suave", color: "ambar-oscuro", icono: "mail-unread-outline" },
  en_revision: { texto: "En revisión", clase: "bg-marca-suave", color: "marca", icono: "search-outline" },
  cerrado: { texto: "Resuelto", clase: "bg-exito-suave", color: "exito", icono: "checkmark-circle-outline" },
};

export const CATEGORIA_TEXTO: Record<string, string> = {
  consulta: "Consulta",
  reclamo: "Reclamo",
  sugerencia: "Sugerencia",
};

/** Pasos del seguimiento, en orden. */
export const PASOS = ["abierto", "en_revision", "cerrado"] as const;
