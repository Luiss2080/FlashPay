import React from "react";
import { StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { espacios, neutros, radios, sombra } from "../../ui/tokens";
import { IconoMarca } from "./IconoMarca";
import { Pulsa } from "./Pulsa";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  onPress: () => void;
  variante?: "marca" | "acento";
};

/** Tarjeta cuadrada con ícono de marca y título corto (equivale a `AccesoRapido`). */
export function AccesoRapido({ icono, titulo, onPress, variante }: Props) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={titulo} style={estilos.tarjeta}>
      <IconoMarca icono={icono} tamano={44} variante={variante} />
      <Text style={estilos.titulo} numberOfLines={2}>
        {titulo}
      </Text>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    flex: 1,
    minHeight: 96,
    backgroundColor: neutros.blanco,
    borderRadius: radios.boton,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: espacios.m,
    paddingHorizontal: espacios.xs,
    ...sombra,
  },
  titulo: {
    marginTop: espacios.s,
    fontSize: 12.5,
    fontWeight: "700",
    color: neutros.tinta,
    textAlign: "center",
  },
});
