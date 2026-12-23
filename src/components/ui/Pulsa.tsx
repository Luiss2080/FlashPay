import React, { useRef } from "react";
import { Animated, Pressable, PressableProps, StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { useReducirMovimiento } from "./movimiento";

type Props = Omit<PressableProps, "style"> & {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Clases de Tailwind: las de ubicación (flex-1, m-*, w-*, self-*, absolute…) van al botón; el resto, al contenido que se achica. */
  className?: string;
};

/** Claves de ubicación que van en el Pressable para que el botón ocupe su lugar en la fila. */
const UBICACION = [
  "flex", "flexGrow", "flexShrink", "flexBasis", "alignSelf", "width", "minWidth", "maxWidth",
  "margin", "marginTop", "marginBottom", "marginLeft", "marginRight", "marginHorizontal", "marginVertical",
  "position", "top", "bottom", "left", "right", "zIndex",
] as const;

/** Lo mismo para las clases de Tailwind. */
const CLASE_UBICACION =
  /^(-?m[trblxy]?-|flex-1$|flex-auto$|flex-none$|grow|shrink|basis-|self-|w-|min-w-|max-w-|absolute$|relative$|-?top-|-?bottom-|-?left-|-?right-|inset-|z-)/;
const CLASE_ESTIRA = /^(flex-1$|flex-auto$|grow|w-|basis-)/;

function separar(style: StyleProp<ViewStyle>) {
  const plano = { ...(StyleSheet.flatten(style) || {}) } as Record<string, unknown>;
  const fuera: Record<string, unknown> = {};
  for (const clave of UBICACION) {
    if (clave in plano) {
      fuera[clave] = plano[clave];
      delete plano[clave];
    }
  }
  return { fuera: fuera as ViewStyle, dentro: plano as ViewStyle, estira: "flex" in fuera || "width" in fuera || "flexGrow" in fuera };
}

export function separarClases(className = "") {
  const fuera: string[] = [];
  const dentro: string[] = [];
  for (const c of className.split(/\s+/).filter(Boolean)) (CLASE_UBICACION.test(c) ? fuera : dentro).push(c);
  return { fuera: fuera.join(" "), dentro: dentro.join(" "), estira: fuera.some((c) => CLASE_ESTIRA.test(c)) };
}

/** Botón que se achica un 4 % al presionarlo (equivale a `Pulsa`). */
export function Pulsa({ children, style, className, onPressIn, onPressOut, ...resto }: Props) {
  const reducir = useReducirMovimiento();
  const escala = useRef(new Animated.Value(1)).current;
  const animar = (valor: number) =>
    Animated.spring(escala, { toValue: valor, useNativeDriver: true, speed: 40, bounciness: 6 }).start();

  const estilo = separar(style);
  const clases = separarClases(className);
  // Si el botón se estira (flex o ancho), el contenido también.
  const estira = estilo.estira || clases.estira;
  return (
    <Pressable
      accessibilityRole="button"
      className={clases.fuera}
      style={estilo.fuera}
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
      <Animated.View style={[estira && { flexGrow: 1 }, { transform: [{ scale: escala }] }]}>
        <View className={`${estira ? "grow " : ""}${clases.dentro}`} style={estilo.dentro}>
          {children}
        </View>
      </Animated.View>
    </Pressable>
  );
}
