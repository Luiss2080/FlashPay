import React from "react";
import { ScrollView, StyleSheet, Text } from "react-native";

import { colors } from "../../utils/theme";
import { espacios, neutros, radios } from "../../ui/tokens";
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
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.fila}>
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <Pulsa
            key={o.valor}
            accessibilityRole="radio"
            accessibilityState={{ selected: activo }}
            accessibilityLabel={o.texto}
            onPress={() => onCambiar(o.valor)}
            style={[estilos.chip, activo && estilos.activo]}
          >
            <Text style={[estilos.texto, activo && estilos.textoActivo]}>{o.texto}</Text>
          </Pulsa>
        );
      })}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  fila: { gap: espacios.s },
  chip: {
    minHeight: 40,
    paddingHorizontal: espacios.l,
    borderRadius: radios.pildora,
    backgroundColor: neutros.blanco,
    borderWidth: 1.5,
    borderColor: neutros.linea,
    justifyContent: "center",
  },
  activo: { backgroundColor: colors.primary, borderColor: colors.primary },
  texto: { fontSize: 14, fontWeight: "700", color: neutros.tinta },
  textoActivo: { color: "#FFFFFF" },
});
