/**
 * Tokens de diseño de FlashPay, con las mismas medidas que CrucePass
 * (lib/ui/theme en la app Flutter): radios 24 / 18 / 999, sombra suave
 * 0 4 16 al 7 % y degradados de marca para íconos y botones.
 */
import { colors } from "../utils/theme";

export const radios = {
  tarjeta: 24,
  boton: 18,
  campo: 16,
  icono: 14,
  pildora: 999,
} as const;

export const espacios = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
} as const;

/** Sombra de las hojas y tarjetas: 0 4 16 #0E1B2C al 7 %. */
export const sombra = {
  shadowColor: "#0E1B2C",
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/** Colores neutros para el contenido dentro de las hojas blancas. */
export const neutros = {
  fondoClaro: "#F1F4F7",
  tinta: "#0E1B2C",
  gris: "#5E6B78",
  linea: "#DCE3E9",
  blanco: "#FFFFFF",
} as const;

/** Degradados de marca (de arriba a la izquierda a abajo a la derecha). */
export const degradados = {
  icono: ["#8B5CF6", colors.primaryDark] as const,
  boton: [colors.primaryDark, colors.accent, colors.primary] as const,
  acento: ["#FCD34D", colors.secondary] as const,
};

export const tipografia = {
  titulo: { fontSize: 20, fontWeight: "800" as const },
  seccion: { fontSize: 17, fontWeight: "700" as const },
  cuerpo: { fontSize: 14, fontWeight: "400" as const },
  nota: { fontSize: 12, fontWeight: "400" as const },
};
