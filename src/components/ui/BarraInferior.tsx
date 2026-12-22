import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { neutros } from "../../ui/tokens";

type Icono = keyof typeof Ionicons.glyphMap;

/** Íconos (apagado, encendido) y texto de cada pestaña. */
export const PESTANAS: Record<string, { icono: [Icono, Icono]; texto: string }> = {
  Inicio: { icono: ["home-outline", "home"], texto: "Inicio" },
  Historial: { icono: ["time-outline", "time"], texto: "Historial" },
  QR: { icono: ["qr-code-outline", "qr-code"], texto: "Escanear" },
  Promos: { icono: ["gift-outline", "gift"], texto: "Promos" },
  Perfil: { icono: ["person-outline", "person"], texto: "Perfil" },
};

/** Barra inferior blanca con la pestaña activa en píldora (equivale a `BarraInferior`). */
export function BarraInferior({ state, navigation }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[estilos.barra, { paddingBottom: Math.max(bottom, 10) }]} accessibilityRole="tablist">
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
            style={estilos.pestana}
          >
            <View style={[estilos.pildora, activa && estilos.pildoraActiva]}>
              <Ionicons
                name={datos.icono[activa ? 1 : 0]}
                size={22}
                color={activa ? colors.primary : neutros.gris}
              />
            </View>
            <Text style={[estilos.texto, { color: activa ? colors.primary : neutros.gris }]} numberOfLines={1}>
              {datos.texto}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexDirection: "row",
    backgroundColor: neutros.blanco,
    paddingTop: 8,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#0E1B2C",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  pestana: { flex: 1, alignItems: "center" },
  pildora: { paddingHorizontal: 18, paddingVertical: 5, borderRadius: 999 },
  pildoraActiva: { backgroundColor: "#EDE9FE" },
  texto: { fontSize: 11.5, fontWeight: "700", marginTop: 2 },
});
