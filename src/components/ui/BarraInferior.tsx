import React from "react";
import { Pressable, View } from "react-native";
import { Text } from "./Texto";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { neutros } from "../../ui/tokens";
import { useTema } from "../../ui/tema";

type Icono = keyof typeof Ionicons.glyphMap;

/** Íconos (apagado, encendido) y texto de cada pestaña. */
export const PESTANAS: Record<string, { icono: [Icono, Icono]; texto: string }> = {
  Inicio: { icono: ["home-outline", "home"], texto: "Inicio" },
  Historial: { icono: ["time-outline", "time"], texto: "Historial" },
  QR: { icono: ["qr-code-outline", "qr-code"], texto: "Escanear" },
  Promos: { icono: ["gift-outline", "gift"], texto: "Promos" },
  Perfil: { icono: ["person-outline", "person"], texto: "Perfil" },
};

/**
 * Barra inferior blanca con la pestaña activa en píldora (equivale a `BarraInferior`).
 * En tablet, las pestañas quedan centradas con un ancho máximo de 720 px.
 */
export function BarraInferior({ state, navigation }: BottomTabBarProps) {
  const { paleta } = useTema();
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      className="rounded-t-tarjeta bg-superficie pt-2"
      style={{
        paddingBottom: Math.max(bottom, 10),
        shadowColor: "#0E1B2C",
        shadowOpacity: 0.08,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: -4 },
        elevation: 12,
      }}
    >
      <View className="w-full max-w-formulario flex-row self-center" accessibilityRole="tablist">
        {state.routes.map((ruta, i) => {
          const activa = state.index === i;
          const datos = PESTANAS[ruta.name] ?? { icono: ["ellipse-outline", "ellipse"], texto: ruta.name };
          const ir = () => {
            const evento = navigation.emit({ type: "tabPress", target: ruta.key, canPreventDefault: true });
            if (!activa && !evento.defaultPrevented) navigation.navigate(ruta.name);
          };
          return (
            <Pressable
              key={ruta.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: activa }}
              accessibilityLabel={datos.texto}
              onPress={ir}
              className="flex-1 items-center"
            >
              <View className={`rounded-pildora px-[18px] py-[5px] ${activa ? "bg-marca-suave" : ""}`}>
                <Ionicons name={datos.icono[activa ? 1 : 0]} size={22} color={activa ? paleta.marca : paleta.gris} />
              </View>
              <Text className={`mt-0.5 text-[11.5px] font-bold ${activa ? "text-marca" : "text-gris"}`} numberOfLines={1}>
                {datos.texto}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
