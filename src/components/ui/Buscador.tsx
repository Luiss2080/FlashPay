import React from "react";
import { Pressable, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { neutros } from "../../ui/tokens";
import { useTema } from "../../ui/tema";
import { escalar } from "../../ui/escalaTexto";

type Props = { valor: string; onCambiar: (texto: string) => void; placeholder?: string };

/** Campo de búsqueda en píldora con lupa y botón para borrar. */
export function Buscador({ valor, onCambiar, placeholder = "Buscar" }: Props) {
  const { paleta, escala } = useTema();
  return (
    <View className="h-[50px] flex-row items-center rounded-pildora bg-superficie px-4 shadow-suave">
      <Ionicons name="search" size={20} color={paleta.gris} />
      <TextInput
        value={valor}
        onChangeText={onCambiar}
        placeholder={placeholder}
        placeholderTextColor={paleta.gris}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        className="ml-2 min-w-0 flex-1 py-0 text-[15px] text-tinta"
        style={escala !== 1 ? { fontSize: escalar(15, escala) } : undefined}
      />
      {valor ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={() => onCambiar("")} hitSlop={10}>
          <Ionicons name="close-circle" size={20} color={paleta.gris} />
        </Pressable>
      ) : null}
    </View>
  );
}
