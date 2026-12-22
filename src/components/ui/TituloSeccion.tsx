import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "../../utils/theme";
import { espacios, neutros, tipografia } from "../../ui/tokens";

type Props = {
  titulo: string;
  /** Texto del enlace a la derecha, por ejemplo «Ver todo». */
  accion?: string;
  onAccion?: () => void;
};

/** Título de sección con la barra vertical de acento (equivale a `TituloSeccion`). */
export function TituloSeccion({ titulo, accion, onAccion }: Props) {
  return (
    <View style={estilos.fila}>
      <View style={estilos.barra} />
      <Text accessibilityRole="header" style={estilos.titulo}>
        {titulo}
      </Text>
      {accion && onAccion ? (
        <Pressable accessibilityRole="button" onPress={onAccion} hitSlop={8}>
          <Text style={estilos.accion}>{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", marginBottom: espacios.m },
  barra: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: colors.secondary,
    marginRight: espacios.s,
  },
  titulo: { ...tipografia.seccion, flex: 1, color: neutros.tinta },
  accion: { fontSize: 14, fontWeight: "700", color: colors.primary },
});
