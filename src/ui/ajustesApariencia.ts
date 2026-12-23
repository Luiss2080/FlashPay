/** Ajustes de apariencia (tema y tamaño del texto): funciones puras, sin React Native. */
import type { Tema } from "./paletas";
import type { TamanoTexto } from "./escalaTexto";

export type Apariencia = "sistema" | "claro" | "oscuro";
export type Ajustes = { apariencia: Apariencia; tamano: TamanoTexto };

export const AJUSTES_POR_DEFECTO: Ajustes = { apariencia: "sistema", tamano: "normal" };

/** Lee los ajustes guardados, con valores por defecto si faltan o están dañados. */
export function leerAjustes(texto: string | null): Ajustes {
  try {
    const a = texto ? JSON.parse(texto) : {};
    return {
      apariencia: ["sistema", "claro", "oscuro"].includes(a?.apariencia) ? a.apariencia : AJUSTES_POR_DEFECTO.apariencia,
      tamano: ["normal", "grande", "muy-grande"].includes(a?.tamano) ? a.tamano : AJUSTES_POR_DEFECTO.tamano,
    };
  } catch {
    return AJUSTES_POR_DEFECTO;
  }
}

/** El tema que se ve: el elegido, o el del sistema si eligió «Sistema». */
export const temaEfectivo = (apariencia: Apariencia, sistema: string | null | undefined): Tema =>
  apariencia === "sistema" ? (sistema === "dark" ? "oscuro" : "claro") : apariencia;
