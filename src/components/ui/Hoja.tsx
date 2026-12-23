import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { espacios } from "../../ui/tokens";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  className?: string;
  /** Relleno interno; por defecto 16. */
  relleno?: number;
};

/** Tarjeta blanca con esquinas de 24 y sombra suave (equivale a `Hoja` de CrucePass). */
export function Hoja({ children, style, className = "", relleno = espacios.l }: Props) {
  return (
    <View className={`rounded-tarjeta bg-superficie shadow-suave ${className}`} style={[{ padding: relleno }, style]}>
      {children}
    </View>
  );
}
