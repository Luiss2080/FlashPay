import React from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { espacios, neutros, radios, sombra } from "../../ui/tokens";

type Props = { valor: string; onCambiar: (texto: string) => void; placeholder?: string };

/** Campo de búsqueda en píldora con lupa y botón para borrar. */
export function Buscador({ valor, onCambiar, placeholder = "Buscar" }: Props) {
  return (
    <View style={estilos.caja}>
      <Ionicons name="search" size={20} color={neutros.gris} />
      <TextInput
        value={valor}
        onChangeText={onCambiar}
        placeholder={placeholder}
        placeholderTextColor={neutros.gris}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        style={estilos.entrada}
      />
      {valor ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={() => onCambiar("")} hitSlop={10}>
          <Ionicons name="close-circle" size={20} color={neutros.gris} />
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: neutros.blanco,
    borderRadius: radios.pildora,
    paddingHorizontal: espacios.l,
    height: 50,
    ...sombra,
  },
  entrada: { flex: 1, marginLeft: espacios.s, fontSize: 15, color: neutros.tinta, paddingVertical: 0 },
});
