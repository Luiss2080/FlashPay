import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Text } from "./Texto";
import { Pulsa } from "./Pulsa";
import { useTema } from "../../ui/tema";

type Opcion<T extends string> = {
  valor: T;
  texto: string;
  /** Ícono vectorial; si no hay, se muestra `muestra` (por ejemplo «Aa» a otro tamaño). */
  icono?: keyof typeof Ionicons.glyphMap;
  muestra?: { texto: string; tamano: number };
};

type Props<T extends string> = {
  etiqueta: string;
  opciones: Opcion<T>[];
  valor: T;
  onCambiar: (valor: T) => void;
};

/** Opciones en tarjetas iguales lado a lado (tema, tamaño de texto), al estilo CrucePass. */
export function SelectorTarjetas<T extends string>({ etiqueta, opciones, valor, onCambiar }: Props<T>) {
  const { paleta } = useTema();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
      <Text className="mb-2 ml-1 text-[13px] font-semibold text-gris">{etiqueta}</Text>
      <View className="flex-row gap-2.5">
        {opciones.map((o) => {
          const activo = o.valor === valor;
          return (
            <Pulsa
              key={o.valor}
              accessibilityRole="radio"
              accessibilityState={{ selected: activo, checked: activo }}
              accessibilityLabel={`${etiqueta}: ${o.texto}`}
              onPress={() => onCambiar(o.valor)}
              className={`min-h-[84px] flex-1 items-center justify-center gap-1.5 rounded-boton border-2 px-1 py-3 ${
                activo ? "border-marca bg-marca-tinte" : "border-linea bg-superficie"
              }`}
            >
              {o.icono ? (
                <Ionicons name={o.icono} size={24} color={activo ? paleta.marca : paleta.gris} />
              ) : o.muestra ? (
                <Text style={{ fontSize: o.muestra.tamano, lineHeight: 26 }} className={`font-extrabold ${activo ? "text-marca" : "text-gris"}`}>
                  {o.muestra.texto}
                </Text>
              ) : null}
              <Text className={`text-center text-[13px] font-bold ${activo ? "text-marca" : "text-tinta"}`} numberOfLines={1}>
                {o.texto}
              </Text>
              {activo ? (
                <View className="absolute right-1.5 top-1.5">
                  <Ionicons name="checkmark-circle" size={18} color={paleta.marca} />
                </View>
              ) : null}
            </Pulsa>
          );
        })}
      </View>
    </View>
  );
}
