import React from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { degradados, espacios } from "../../ui/tokens";
import { FondoDegradado } from "./FondoDegradado";

type BotonRedondoProps = {
  icono: keyof typeof Ionicons.glyphMap;
  etiqueta: string;
  onPress: () => void;
  /** Número para el globito rojo (notificaciones). */
  contador?: number;
};

/** Botón circular translúcido para la cabecera. */
export function BotonRedondo({ icono, etiqueta, onPress, contador }: BotonRedondoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={contador ? `${etiqueta}, ${contador} sin leer` : etiqueta}
      onPress={onPress}
      hitSlop={6}
      style={estilos.redondo}
    >
      <Ionicons name={icono} size={22} color="#FFFFFF" />
      {contador ? (
        <View style={estilos.globo}>
          <Text style={estilos.textoGlobo}>{contador > 9 ? "9+" : contador}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

type Props = {
  titulo: string;
  subtitulo?: string;
  /** Imagen de fondo (por ejemplo assets/cabecera-inicio.png). Sin imagen se usa el degradado de marca. */
  imagen?: ImageSourcePropType;
  /** Elemento a la izquierda del título, por ejemplo el avatar. */
  izquierda?: React.ReactNode;
  /** Botones redondos a la derecha. */
  acciones?: React.ReactNode;
  onAtras?: () => void;
  /** Contenido extra debajo del título (por ejemplo el saldo). */
  children?: React.ReactNode;
  /** Espacio que deja abajo para que la hoja se monte encima. */
  solape?: number;
};

/** Cabecera de marca con imagen o degradado, título y botones (equivale a `EncabezadoApp`). */
export function EncabezadoApp({
  titulo,
  subtitulo,
  imagen,
  izquierda,
  acciones,
  onAtras,
  children,
  solape = 28,
}: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[estilos.cabecera, { paddingTop: top + espacios.m, paddingBottom: solape + espacios.l }]}>
      <FondoDegradado colores={degradados.boton} id="encabezado-degradado" />
      {imagen ? (
        <>
          <Image source={imagen} resizeMode="cover" style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
          <View style={[StyleSheet.absoluteFill, estilos.veloImagen]} />
        </>
      ) : null}
      <View style={estilos.fila}>
        {onAtras ? <BotonRedondo icono="chevron-back" etiqueta="Volver" onPress={onAtras} /> : null}
        {izquierda}
        <View style={estilos.textos}>
          <Text accessibilityRole="header" style={estilos.titulo} numberOfLines={1}>
            {titulo}
          </Text>
          {subtitulo ? (
            <Text style={estilos.subtitulo} numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
        </View>
        <View style={estilos.acciones}>{acciones}</View>
      </View>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecera: {
    paddingHorizontal: espacios.xl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  veloImagen: { backgroundColor: "rgba(46,16,101,0.45)" },
  fila: { flexDirection: "row", alignItems: "center" },
  textos: { flex: 1, marginHorizontal: espacios.m },
  titulo: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  subtitulo: { color: "rgba(255,255,255,0.85)", fontSize: 13.5, marginTop: 2 },
  acciones: { flexDirection: "row", gap: espacios.s },
  redondo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  globo: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  textoGlobo: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
});
