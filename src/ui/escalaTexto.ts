/**
 * Tamaño del texto: la preferencia de la persona (Normal, Grande, Muy grande) por el
 * escalado según el ancho de pantalla (como `Escalado` de CrucePass, diseño a 412 px).
 * Funciones puras para poder probarlas sin React Native.
 */
export type TamanoTexto = "normal" | "grande" | "muy-grande";

export const TAMANOS_TEXTO: { valor: TamanoTexto; texto: string; factor: number }[] = [
  { valor: "normal", texto: "Normal", factor: 1 },
  { valor: "grande", texto: "Grande", factor: 1.12 },
  { valor: "muy-grande", texto: "Muy grande", factor: 1.25 },
];

export const ANCHO_DISENO = 412;

export function factorTamano(t: TamanoTexto | string | null | undefined): number {
  return TAMANOS_TEXTO.find((x) => x.valor === t)?.factor ?? 1;
}

/**
 * Escalado por ancho: en celulares chicos el texto baja un poco (hasta 0,92) y en
 * tablet sube un poco (hasta 1,08); nunca más, para que no se vea enorme.
 */
export function factorAncho(ancho: number): number {
  if (!Number.isFinite(ancho) || ancho <= 0) return 1;
  const f = ancho / ANCHO_DISENO;
  return Math.min(1.08, Math.max(0.92, Math.round(f * 100) / 100));
}

/** Medidas de los tokens de tailwind.config.js (fontSize y lineHeight en px). */
const TOKENS: Record<string, [number, number?]> = {
  xs: [12, 16],
  sm: [14, 20],
  base: [16, 24],
  lg: [18, 28],
  xl: [20, 28],
  "2xl": [24, 32],
  "3xl": [30, 36],
  nota: [12, 16],
  cuerpo: [14, 20],
  seccion: [17, 22],
  titulo: [20, 26],
};

const LEADING: Record<string, number> = { "3": 12, "4": 16, "5": 20, "6": 24, "7": 28, "8": 32 };

/**
 * Lee el tamaño y el interlineado que pone un className de Tailwind
 * («text-[13.5px] leading-5», «text-titulo»…). Devuelve undefined si no hay.
 */
export function medidasDeClase(className: string | undefined): { fontSize?: number; lineHeight?: number } {
  if (!className) return {};
  let fontSize: number | undefined;
  let lineHeight: number | undefined;
  for (const c of className.split(/\s+/)) {
    let m = /^text-\[(\d+(?:\.\d+)?)px\]$/.exec(c);
    if (m) {
      fontSize = Number(m[1]);
      continue;
    }
    m = /^text-([a-z0-9]+)$/.exec(c);
    if (m && TOKENS[m[1]]) {
      fontSize = TOKENS[m[1]][0];
      if (lineHeight === undefined) lineHeight = TOKENS[m[1]][1];
      continue;
    }
    m = /^leading-\[(\d+(?:\.\d+)?)px\]$/.exec(c);
    if (m) {
      lineHeight = Number(m[1]);
      continue;
    }
    m = /^leading-(\d)$/.exec(c);
    if (m && LEADING[m[1]]) lineHeight = LEADING[m[1]];
  }
  return { fontSize, lineHeight };
}

/** Tamaño final con el factor, redondeado a medio píxel. */
export const escalar = (px: number, factor: number) => Math.round(px * factor * 2) / 2;
