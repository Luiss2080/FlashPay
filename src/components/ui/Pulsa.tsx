import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from "react-native";

import { useReducirMovimiento } from "./movimiento";

type Props = Omit<PressableProps, "style"> & {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Claves de ubicación que van en el Pressable para que el botón ocupe su lugar en la fila. */
const UBICACION = [
  "flex", "flexGrow", "flexShrink", "flexBasis", "alignSelf", "width", "minWidth", "maxWidth",
  "margin", "marginTop", "marginBottom", "marginLeft", "marginRight", "marginHorizontal", "marginVertical",
  "position", "top", "bottom", "left", "right", "zIndex",
] as const;

function separar(style: StyleProp<ViewStyle>) {
  const plano = { ...(StyleSheet.flatten(style) || {}) } as Record<string, unknown>;
  const fuera: Record<string, unknown> = {};
  for (const clave of UBICACION) {
    if (clave in plano) {
      fuera[clave] = plano[clave];
      delete plano[clave];
    }
  }
  // Si el botón se estira (flex o ancho), el contenido también.
  if ("flex" in fuera || "width" in fuera || "flexGrow" in fuera) plano.flexGrow = 1;
  return { fuera: fuera as ViewStyle, dentro: plano as ViewStyle };
}

/** Botón que se achica un 4 % al presionarlo (equivale a `Pulsa`). */
export function Pulsa({ children, style, onPressIn, onPressOut, ...resto }: Props) {
  const reducir = useReducirMovimiento();
  const escala = useRef(new Animated.Value(1)).current;
  const animar = (valor: number) =>
    Animated.spring(escala, { toValue: valor, useNativeDriver: true, speed: 40, bounciness: 6 }).start();

  const { fuera, dentro } = separar(style);
  return (
    <Pressable
      accessibilityRole="button"
      style={fuera}
      {...resto}
      onPressIn={(e) => {
        if (!reducir) animar(0.96);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reducir) animar(1);
        onPressOut?.(e);
      }}
    >
      <Animated.View style={[dentro, { transform: [{ scale: escala }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
