import React, { useEffect, useRef } from "react";
import { Animated, Pressable, View } from "react-native";
import { Text } from "./Texto";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useReducirMovimiento } from "./movimiento";

export type DatosToast = {
  mensaje: string;
  icono?: keyof typeof Ionicons.glyphMap;
  /** Botón a la derecha, por ejemplo «Deshacer». */
  accion?: { texto: string; onPress: () => void };
  /** Milisegundos en pantalla; por defecto 4000. */
  duracion?: number;
};

type Props = { toast: (DatosToast & { id: number }) | null; onCerrar: () => void };

/** Aviso breve abajo que entra con resorte y sale solo, con acción opcional (deshacer). */
export function Toast({ toast, onCerrar }: Props) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const avance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toast) return;
    if (reducir) avance.setValue(1);
    else {
      avance.setValue(0);
      Animated.spring(avance, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 7 }).start();
    }
    const t = setTimeout(() => {
      if (reducir) onCerrar();
      else Animated.timing(avance, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => onCerrar());
    }, toast.duracion ?? 4000);
    return () => clearTimeout(t);
    // Cada toast nuevo (su id) reinicia la animación y el tiempo; onCerrar cambia en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast?.id]);

  if (!toast) return null;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        bottom: bottom + 88,
        alignItems: "center",
        opacity: avance,
        transform: [{ translateY: avance.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
      }}
    >
      <View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        className="w-full max-w-hoja flex-row items-center rounded-boton bg-[#0E1B2C] px-4 dark:border dark:border-[#4C3A82] dark:bg-[#2A2343] py-3 shadow-marca"
      >
        <Ionicons name={toast.icono ?? "checkmark-circle"} size={20} color="#FCD34D" />
        <Text className="ml-3 flex-1 text-[14.5px] font-semibold text-white">{toast.mensaje}</Text>
        {toast.accion ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={toast.accion.texto}
            hitSlop={8}
            onPress={() => {
              toast.accion?.onPress();
              onCerrar();
            }}
            className="ml-2 rounded-pildora bg-white/15 px-3.5 py-2"
          >
            <Text className="text-[14px] font-extrabold text-ambar-claro">{toast.accion.texto}</Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}
