import React from "react";
import { Pressable, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { neutros } from "../../ui/tokens";

type Props = { valor: string; onCambiar: (texto: string) => void; placeholder?: string };

/** Campo de búsqueda en píldora con lupa y botón para borrar. */
export function Buscador({ valor, onCambiar, placeholder = "Buscar" }: Props) {
  return (
    <View className="h-[50px] flex-row items-center rounded-pildora bg-white px-4 shadow-suave">
      <Ionicons name="search" size={20} color={neutros.gris} />
      <TextInput
        value={valor}
        onChangeText={onCambiar}
        placeholder={placeholder}
        placeholderTextColor={neutros.gris}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        className="ml-2 min-w-0 flex-1 py-0 text-[15px] text-tinta"
      />
      {valor ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={() => onCambiar("")} hitSlop={10}>
          <Ionicons name="close-circle" size={20} color={neutros.gris} />
        </Pressable>
      ) : null}
    </View>
  );
}
