import React from "react";
import { ImageSourcePropType, Pressable, View } from "react-native";
import { Text } from "./Texto";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { degradados, espacios } from "../../ui/tokens";
import { FondoDegradado } from "./FondoDegradado";
import { ImagenFondo } from "./ImagenFondo";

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
      className="h-[42px] w-[42px] items-center justify-center rounded-full bg-white/[0.18]"
    >
      <Ionicons name={icono} size={22} color="#FFFFFF" />
      {contador ? (
        <View className="absolute -right-0.5 -top-0.5 h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-peligro-fijo px-1">
          <Text className="text-[10px] font-extrabold text-white">{contador > 9 ? "9+" : contador}</Text>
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
    <View className="overflow-hidden rounded-b-[28px] px-5" style={{ paddingTop: top + espacios.m, paddingBottom: solape + espacios.l }}>
      <FondoDegradado colores={degradados.boton} id="encabezado-degradado" />
      {imagen ? (
        <>
          <ImagenFondo source={imagen} accessibilityIgnoresInvertColors />
          <View className="absolute inset-0 bg-[rgba(46,16,101,0.45)]" />
        </>
      ) : null}
      {/* En tablet, título y botones se alinean con el contenido centrado (960 px). */}
      <View className="w-full max-w-contenido flex-row items-center self-center">
        {onAtras ? <BotonRedondo icono="chevron-back" etiqueta="Volver" onPress={onAtras} /> : null}
        {izquierda}
        <View className="mx-3 flex-1">
          <Text accessibilityRole="header" className="text-titulo font-extrabold text-white" numberOfLines={1}>
            {titulo}
          </Text>
          {subtitulo ? (
            <Text className="mt-0.5 text-[13.5px] text-white/85" numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
        </View>
        <View className="flex-row gap-2">{acciones}</View>
      </View>
      <View className="w-full max-w-contenido self-center">{children}</View>
    </View>
  );
}
