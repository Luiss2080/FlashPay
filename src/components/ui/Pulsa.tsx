import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from "react-native";

import { useReducirMovimiento } from "./movimiento";

type Props = Omit<PressableProps, "style"> & {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Botón que se achica un 4 % al presionarlo (equivale a `Pulsa`). */
export function Pulsa({ children, style, onPressIn, onPressOut, ...resto }: Props) {
  const reducir = useReducirMovimiento();
  const escala = useRef(new Animated.Value(1)).current;
  const animar = (valor: number) =>
    Animated.spring(escala, { toValue: valor, useNativeDriver: true, speed: 40, bounciness: 6 }).start();

  return (
    <Pressable
      accessibilityRole="button"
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
      <Animated.View style={[style, { transform: [{ scale: escala }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
