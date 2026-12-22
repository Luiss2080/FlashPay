/**
 * Catálogo de imágenes de la app (assets/images, por tipo). Todas pasan por
 * aquí para que las pantallas no repitan rutas y Metro las empaquete una vez.
 */
import { ImageSourcePropType } from "react-native";

export const cabeceras = {
  login: require("../../assets/images/cabeceras/cabecera-login.png"),
  pieLogin: require("../../assets/images/cabeceras/pie-login.png"),
  inicio: require("../../assets/images/cabeceras/cabecera-inicio.png"),
};

export const tarjetas = {
  flashpay: require("../../assets/images/tarjetas/tarjeta-flashpay.png"),
};

export const ilustraciones = {
  bienvenidaEnviar: require("../../assets/images/ilustraciones/bienvenida-enviar.png"),
  bienvenidaServicios: require("../../assets/images/ilustraciones/bienvenida-servicios.png"),
  bienvenidaSeguridad: require("../../assets/images/ilustraciones/bienvenida-seguridad.png"),
  marcoQr: require("../../assets/images/ilustraciones/marco-qr.png"),
  operacionExitosa: require("../../assets/images/ilustraciones/operacion-exitosa.png"),
  operacionFallida: require("../../assets/images/ilustraciones/operacion-fallida.png"),
};

export const vacios = {
  favoritos: require("../../assets/images/vacios/vacio-favoritos.png"),
  historial: require("../../assets/images/vacios/vacio-historial.png"),
  metas: require("../../assets/images/vacios/vacio-metas.png"),
  notificaciones: require("../../assets/images/vacios/vacio-notificaciones.png"),
  promociones: require("../../assets/images/vacios/vacio-promociones.png"),
};

const METAS: Record<string, ImageSourcePropType> = {
  wallet: require("../../assets/images/metas/meta-ahorro.png"),
  home: require("../../assets/images/metas/meta-casa.png"),
  school: require("../../assets/images/metas/meta-estudios.png"),
  laptop: require("../../assets/images/metas/meta-tecnologia.png"),
  car: require("../../assets/images/metas/meta-vehiculo.png"),
  airplane: require("../../assets/images/metas/meta-viaje.png"),
};

/** Imagen de una meta según su ícono guardado, o null si no tiene una propia. */
export const imagenMeta = (icono: string | null | undefined): ImageSourcePropType | null =>
  (icono && METAS[icono]) || null;

const PROMOS: [RegExp, ImageSourcePropType][] = [
  [/cine|pel[ií]cula/, require("../../assets/images/promociones/promo-cine.png")],
  [/comida|combo|restaur|delivery/, require("../../assets/images/promociones/promo-comida.png")],
  [/ropa|moda|tienda/, require("../../assets/images/promociones/promo-ropa.png")],
  [/tecno|celular|accesorio/, require("../../assets/images/promociones/promo-tecnologia.png")],
];

/** Imagen de una promoción según su tema, o null si no hay una para él. */
export function imagenPromo(texto: string): ImageSourcePropType | null {
  const t = texto.toLowerCase();
  return PROMOS.find(([re]) => re.test(t))?.[1] ?? null;
}
