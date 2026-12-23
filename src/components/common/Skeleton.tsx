import React, { useEffect, useRef, useState } from "react";
import { Animated, DimensionValue, Easing, LayoutChangeEvent, StyleProp, View, ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { useReducirMovimiento } from "../ui/movimiento";
import { useTema } from "../../ui/tema";

interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  style?: StyleProp<ViewStyle>;
  className?: string;
  variant?: "rect" | "circle";
}

let contador = 0;

/**
 * Bloque de carga con brillo que lo recorre (shimmer), como los esqueletos de CrucePass.
 * Con «reducir movimiento» queda fijo, sin brillo.
 */
export const Skeleton: React.FC<SkeletonProps> = ({ width = "100%", height = 20, style, className = "", variant = "rect" }) => {
  const reducir = useReducirMovimiento();
  const { oscuro } = useTema();
  const avance = useRef(new Animated.Value(0)).current;
  const [ancho, setAncho] = useState(0);
  const id = useRef(`brillo-${++contador}`).current;

  useEffect(() => {
    if (reducir || !ancho) return;
    const ciclo = Animated.loop(
      Animated.timing(avance, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    );
    ciclo.start();
    return () => ciclo.stop();
  }, [avance, ancho, reducir]);

  const radio = variant === "circle" ? (typeof height === "number" ? height / 2 : 999) : 8;
  const onLayout = (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width);

  return (
    <View
      onLayout={onLayout}
      className={`overflow-hidden bg-linea/70 ${className}`}
      style={[{ width, height, borderRadius: radio }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {ancho && !reducir ? (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: ancho,
            transform: [{ translateX: avance.interpolate({ inputRange: [0, 1], outputRange: [-ancho, ancho] }) }],
          }}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
                <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={oscuro ? 0.1 : 0.65} />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${id})`} />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
};
