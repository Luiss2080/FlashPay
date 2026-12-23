import { useWindowDimensions } from "react-native";

/** Desde este ancho la app usa el diseño de tablet. */
export const ANCHO_TABLET = 768;
/** Ancho máximo del contenido centrado en tablet. */
export const ANCHO_CONTENIDO = 960;

/**
 * Medidas de la ventana (cambian al girar o al redimensionar en web).
 * `columnas(2)` devuelve 2 en tablet y 1 en celular, para grillas de tarjetas.
 */
export function useDiseno() {
  const { width, height } = useWindowDimensions();
  const tablet = width >= ANCHO_TABLET;
  const anchoUtil = Math.min(width, ANCHO_CONTENIDO);
  return {
    ancho: width,
    alto: height,
    tablet,
    anchoUtil,
    columnas: (enTablet: number, enCelular = 1) => (tablet ? enTablet : enCelular),
  };
}
