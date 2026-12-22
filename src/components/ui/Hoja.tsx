import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { espacios, neutros, radios, sombra } from "../../ui/tokens";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Relleno interno; por defecto 16. */
  relleno?: number;
};

/** Tarjeta blanca con esquinas de 24 y sombra suave (equivale a `Hoja` de CrucePass). */
export function Hoja({ children, style, relleno = espacios.l }: Props) {
  return <View style={[estilos.hoja, { padding: relleno }, style]}>{children}</View>;
}

const estilos = StyleSheet.create({
  hoja: {
    backgroundColor: neutros.blanco,
    borderRadius: radios.tarjeta,
    ...sombra,
  },
});
