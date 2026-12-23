import React, { useRef } from "react";
import { Animated, PanResponder, Pressable, View } from "react-native";
import { Text } from "./Texto";
import { Ionicons } from "@expo/vector-icons";

import { useReducirMovimiento } from "./movimiento";

type Accion = {
  texto: string;
  icono: keyof typeof Ionicons.glyphMap;
  /** Clase de fondo, por ejemplo bg-peligro o bg-marca. */
  fondo: string;
  onPress: () => void;
};

type Props = {
  children: React.ReactNode;
  /** Acción que aparece al deslizar a la izquierda (por ejemplo, eliminar). */
  accion: Accion;
  /** Si se desliza más de este ancho, la acción se ejecuta sola. */
  umbral?: number;
};

const ANCHO_ACCION = 96;

/**
 * Fila que se desliza a la izquierda para mostrar una acción (como en CrucePass).
 * Soltar pasado el umbral la ejecuta; la acción también se puede tocar.
 */
export function FilaDeslizable({ children, accion, umbral = 160 }: Props) {
  const reducir = useReducirMovimiento();
  const x = useRef(new Animated.Value(0)).current;
  // El PanResponder se crea una vez: lee la acción vigente desde una referencia.
  const accionActual = useRef(accion);
  accionActual.current = accion;
  const volver = (a: number) =>
    reducir ? x.setValue(a) : Animated.spring(x, { toValue: a, useNativeDriver: true, speed: 18, bounciness: 4 }).start();

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => x.setValue(Math.min(0, g.dx)),
      onPanResponderRelease: (_, g) => {
        if (g.dx < -umbral) {
          Animated.timing(x, { toValue: -600, duration: 160, useNativeDriver: true }).start(() => {
            accionActual.current.onPress();
            x.setValue(0);
          });
        } else volver(g.dx < -ANCHO_ACCION / 2 ? -ANCHO_ACCION : 0);
      },
      onPanResponderTerminate: () => volver(0),
    }),
  ).current;

  return (
    <View className="overflow-hidden">
      <View className={`absolute bottom-0 right-0 top-0 items-end justify-center ${accion.fondo}`} style={{ left: 0 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accion.texto}
          onPress={() => {
            volver(0);
            accion.onPress();
          }}
          className="h-full items-center justify-center"
          style={{ width: ANCHO_ACCION }}
        >
          <Ionicons name={accion.icono} size={22} color="#FFFFFF" />
          <Text className="mt-1 text-[12px] font-bold text-white">{accion.texto}</Text>
        </Pressable>
      </View>
      <Animated.View style={{ transform: [{ translateX: x }] }} {...pan.panHandlers}>
        <View className="bg-superficie">{children}</View>
      </Animated.View>
    </View>
  );
}
