import React, { useEffect, useRef } from "react";
import { Animated, StyleProp, ViewStyle } from "react-native";

import { useReducirMovimiento } from "./movimiento";

type Props = {
  children: React.ReactNode;
  /** Posición en una lista: cada elemento espera 60 ms más que el anterior. */
  indice?: number;
  style?: StyleProp<ViewStyle>;
};

/** Entra con fundido y un desplazamiento de 16 px hacia arriba (equivale a `Aparece`). */
export function Aparece({ children, indice = 0, style }: Props) {
  const reducir = useReducirMovimiento();
  const progreso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducir) {
      progreso.setValue(1);
      return;
    }
    const animacion = Animated.timing(progreso, {
      toValue: 1,
      duration: 380,
      delay: Math.min(indice, 8) * 60,
      useNativeDriver: true,
    });
    animacion.start();
    return () => animacion.stop();
  }, [indice, progreso, reducir]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progreso,
          transform: [
            { translateY: progreso.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
