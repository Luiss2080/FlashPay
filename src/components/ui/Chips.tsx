import React from "react";
import { ScrollView } from "react-native";
import { Text } from "./Texto";

import { Pulsa } from "./Pulsa";

type Opcion<T extends string> = { valor: T; texto: string };

type Props<T extends string> = {
  opciones: Opcion<T>[];
  /** Opción elegida; null si ninguna. */
  valor: T | null;
  onCambiar: (valor: T) => void;
};

/** Fila de chips para elegir una opción (filtros, métodos, montos). */
export function Chips<T extends string>({ opciones, valor, onCambiar }: Props<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <Pulsa
            key={o.valor}
            accessibilityRole="radio"
            accessibilityState={{ selected: activo }}
            accessibilityLabel={o.texto}
            onPress={() => onCambiar(o.valor)}
            className={`min-h-[40px] justify-center rounded-pildora border-[1.5px] px-4 ${
              activo ? "border-marca-fijo bg-marca-fijo" : "border-linea bg-superficie"
            }`}
          >
            <Text className={`text-[14px] font-bold ${activo ? "text-white" : "text-tinta"}`}>{o.texto}</Text>
          </Pulsa>
        );
      })}
    </ScrollView>
  );
}
