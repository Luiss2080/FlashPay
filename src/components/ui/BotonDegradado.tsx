import React from "react";
import { ActivityIndicator, StyleProp, View, ViewStyle } from "react-native";
import { Text } from "./Texto";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { degradados, radios } from "../../ui/tokens";
import { FondoDegradado } from "./FondoDegradado";
import { Pulsa } from "./Pulsa";

type Props = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
  style?: StyleProp<ViewStyle>;
  className?: string;
  /** «acento» (ámbar con texto oscuro) para fondos morados. */
  variante?: "marca" | "acento";
};

/** Botón principal en píldora con el degradado de marca (equivale a `BotonPrincipal`). */
export function BotonDegradado({ texto, onPress, icono, cargando, deshabilitado, style, className = "", variante = "marca" }: Props) {
  const inactivo = deshabilitado || cargando;
  const acento = variante === "acento";
  const tinta = acento ? colors.onSecondary : "#FFFFFF";
  return (
    <Pulsa
      onPress={onPress}
      disabled={inactivo}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      className={`h-[54px] justify-center overflow-hidden rounded-pildora ${inactivo ? "opacity-60" : ""} ${className}`}
      style={style}
    >
      <FondoDegradado colores={acento ? degradados.acento : degradados.boton} id={acento ? "boton-acento" : "boton-degradado"} radio={radios.pildora} horizontal />
      <View className="flex-row items-center justify-center">
        {cargando ? (
          <ActivityIndicator color={tinta} />
        ) : (
          <>
            {icono ? <Ionicons name={icono} size={20} color={tinta} style={{ marginRight: 8 }} /> : null}
            <Text className={`text-base font-bold ${acento ? "text-sobreAmbar" : "text-white"}`}>{texto}</Text>
          </>
        )}
      </View>
    </Pulsa>
  );
}
