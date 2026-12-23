import React from "react";
import { View } from "react-native";
import { Text } from "./Texto";

type Props = { etiqueta: string; valor: string; destacado?: boolean; separador?: boolean };

/** Fila «etiqueta · valor» para detalles y comprobantes. */
export function FilaDato({ etiqueta, valor, destacado, separador = true }: Props) {
  return (
    <View
      className={`flex-row items-center justify-between py-3 ${separador ? "border-b border-linea" : ""}`}
      accessible
      accessibilityLabel={`${etiqueta}: ${valor}`}
    >
      <Text className="mr-3 text-[14px] text-gris">{etiqueta}</Text>
      <Text className={`shrink text-right text-tinta ${destacado ? "text-base font-extrabold" : "text-[14.5px] font-bold"}`} selectable>
        {valor}
      </Text>
    </View>
  );
}
