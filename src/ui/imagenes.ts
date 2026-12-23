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
  recargaCelular: require("../../assets/images/ilustraciones/recarga-celular.png"),
};

/** Categorías del catálogo de servicios, con su imagen y su nombre para mostrar. */
export const categoriasServicio = [
  { clave: "luz", nombre: "Luz", imagen: require("../../assets/images/servicios/servicio-luz.png") },
  { clave: "agua", nombre: "Agua", imagen: require("../../assets/images/servicios/servicio-agua.png") },
  { clave: "gas", nombre: "Gas", imagen: require("../../assets/images/servicios/servicio-gas.png") },
  { clave: "internet", nombre: "Internet", imagen: require("../../assets/images/servicios/servicio-internet.png") },
  { clave: "telefonia", nombre: "Telefonía", imagen: require("../../assets/images/servicios/servicio-telefonia.png") },
  { clave: "cable", nombre: "Cable y TV", imagen: require("../../assets/images/servicios/servicio-cable.png") },
] as const;

/** Categoría de un servicio según su campo `categoria` o su nombre (null si no encaja). */
export function categoriaServicio(categoria: string, nombre = "") {
  const t = `${categoria} ${nombre}`.toLowerCase();
  const clave = /luz|electric|energ/.test(t)
    ? "luz"
    : /agua/.test(t)
      ? "agua"
      : /gas/.test(t)
        ? "gas"
        : /cable|tv|televis/.test(t)
          ? "cable"
          : /internet|fibra/.test(t)
            ? "internet"
            : /telefon|celular|m[oó]vil/.test(t)
              ? "telefonia"
              : null;
  return categoriasServicio.find((c) => c.clave === clave) ?? null;
}

export const vacios = {
  favoritos: require("../../assets/images/vacios/vacio-favoritos.png"),
  historial: require("../../assets/images/vacios/vacio-historial.png"),
  metas: require("../../assets/images/vacios/vacio-metas.png"),
  notificaciones: require("../../assets/images/vacios/vacio-notificaciones.png"),
  promociones: require("../../assets/images/vacios/vacio-promociones.png"),
  reclamos: require("../../assets/images/vacios/vacio-reclamos.png"),
  estadisticas: require("../../assets/images/vacios/vacio-estadisticas.png"),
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
  [/pizz/, require("../../assets/images/promociones/promo-pizza.png")],
  [/caf[eé]/, require("../../assets/images/promociones/promo-cafe.png")],
  [/comida|combo|restaur|delivery/, require("../../assets/images/promociones/promo-comida.png")],
  [/ropa|moda|tienda/, require("../../assets/images/promociones/promo-ropa.png")],
  [/tecno|celular|accesorio/, require("../../assets/images/promociones/promo-tecnologia.png")],
];

/** Imagen de una promoción según su tema, o null si no hay una para él. */
export function imagenPromo(texto: string): ImageSourcePropType | null {
  const t = texto.toLowerCase();
  return PROMOS.find(([re]) => re.test(t))?.[1] ?? null;
}
