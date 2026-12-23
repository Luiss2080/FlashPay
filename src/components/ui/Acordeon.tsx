import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, LayoutChangeEvent, Pressable, View } from "react-native";
import { Text } from "./Texto";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { useReducirMovimiento } from "./movimiento";
import { useTema } from "../../ui/tema";

type Props = {
  titulo: string;
  children: React.ReactNode;
  abierto: boolean;
  onCambiar: () => void;
  separador?: boolean;
};

/** Pregunta que se despliega con altura animada y flecha que gira (preguntas frecuentes). */
export function Acordeon({ titulo, children, abierto, onCambiar, separador }: Props) {
  const { paleta } = useTema();
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(abierto ? 1 : 0)).current;
  const [alto, setAlto] = useState(0);

  useEffect(() => {
    if (reducir) anim.setValue(abierto ? 1 : 0);
    else Animated.timing(anim, { toValue: abierto ? 1 : 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [abierto, reducir, anim]);

  return (
    <View className={separador ? "border-t border-linea" : ""}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        accessibilityLabel={titulo}
        onPress={onCambiar}
        className="min-h-[56px] flex-row items-center px-3 py-3"
      >
        <Text className={`flex-1 text-[15px] font-bold ${abierto ? "text-marca" : "text-tinta"}`}>{titulo}</Text>
        <Animated.View
          style={{ transform: [{ rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] }) }] }}
        >
          <Ionicons name="chevron-down" size={20} color={abierto ? paleta.marca : paleta.gris} />
        </Animated.View>
      </Pressable>
      <Animated.View
        style={{ overflow: "hidden", height: anim.interpolate({ inputRange: [0, 1], outputRange: [0, alto] }), opacity: anim }}
      >
        {/* Se mide fuera del flujo para conocer el alto final del contenido. */}
        <View
          className="absolute left-0 right-0 px-3 pb-4"
          onLayout={(e: LayoutChangeEvent) => setAlto(e.nativeEvent.layout.height)}
        >
          {children}
        </View>
      </Animated.View>
    </View>
  );
}
