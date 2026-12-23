/**
 * Paletas clara y oscura de FlashPay. Los colores que cambian con el tema son
 * variables CSS (`--fondo`, `--tinta`…) que usa tailwind.config.js como
 * `rgb(var(--x) / <alpha-value>)`; aquí está cada valor en «R G B» (para NativeWind)
 * y en hex (para íconos y props de color que no aceptan className).
 * Contraste comprobado en src/__tests__/paletas.test.ts (texto ≥ 4,5:1 sobre su fondo).
 */
export type Tema = "claro" | "oscuro";

export const COLORES_TEMA = [
  "fondo",
  "superficie",
  "tinta",
  "gris",
  "linea",
  "marca",
  "marca-suave",
  "marca-tinte",
  "marca-borde",
  "ambar-suave",
  "ambar-oscuro",
  "exito",
  "exito-suave",
  "peligro",
  "peligro-suave",
] as const;

export type ColorTema = (typeof COLORES_TEMA)[number];

export const PALETAS: Record<Tema, Record<ColorTema, string>> = {
  claro: {
    fondo: "#F1F4F7",
    superficie: "#FFFFFF",
    tinta: "#0E1B2C",
    gris: "#5E6B78",
    linea: "#DCE3E9",
    marca: "#7C3AED",
    "marca-suave": "#EDE9FE",
    "marca-tinte": "#F5F3FF",
    "marca-borde": "#DDD6FE",
    "ambar-suave": "#FEF3C7",
    "ambar-oscuro": "#B45309",
    exito: "#15803D",
    "exito-suave": "#DCFCE7",
    peligro: "#B91C1C",
    "peligro-suave": "#FEE2E2",
  },
  oscuro: {
    fondo: "#0F0D1A",
    superficie: "#1B172A",
    tinta: "#ECE9F5",
    gris: "#A9A3BE",
    linea: "#342D4A",
    marca: "#B79CFF",
    "marca-suave": "#2E1F57",
    "marca-tinte": "#231A40",
    "marca-borde": "#4C3A82",
    "ambar-suave": "#3F2C0B",
    "ambar-oscuro": "#FCD34D",
    exito: "#4ADE80",
    "exito-suave": "#123823",
    peligro: "#F87171",
    "peligro-suave": "#45161A",
  },
};

/** «#7C3AED» → «124 58 237». */
export function hexARgb(hex: string): string {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** Variables CSS de un tema: { "--fondo": "241 244 247", ... }. */
export function variablesDe(tema: Tema): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const c of COLORES_TEMA) salida[`--${c}`] = hexARgb(PALETAS[tema][c]);
  return salida;
}

/** Luminancia relativa (WCAG 2.1). */
function luminancia(hex: string): number {
  const [r, g, b] = hexARgb(hex)
    .split(" ")
    .map((v) => {
      const c = Number(v) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razón de contraste entre dos colores (1 a 21). */
export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
