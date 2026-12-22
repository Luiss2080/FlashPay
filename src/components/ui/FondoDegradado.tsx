import React, { useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

type Props = {
  colores: readonly string[];
  /** Identificador único del degradado dentro de la pantalla. */
  id: string;
  radio?: number;
  /** Dirección: diagonal (por defecto) o horizontal. */
  horizontal?: boolean;
};

/**
 * Relleno con degradado que ocupa todo su contenedor (va detrás del contenido).
 *
 * Las esquinas las recorta la vista con borderRadius y no el Rect del SVG: en SVG,
 * un rx/ry mayor que la mitad del alto convierte la píldora en un óvalo.
 */
export function FondoDegradado({ colores, id, radio = 0, horizontal = false }: Props) {
  // Id único por instancia: en web los id de SVG son globales y, si dos pantallas montadas
  // usan el mismo, Chrome toma el degradado de la pantalla oculta y no pinta nada.
  const unico = `${id}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const paso = colores.length > 1 ? 1 / (colores.length - 1) : 1;
  return (
    <View style={[StyleSheet.absoluteFill, { borderRadius: radio, overflow: "hidden" }]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={unico} x1="0" y1="0" x2="1" y2={horizontal ? "0" : "1"}>
            {colores.map((c, i) => (
              <Stop key={c + i} offset={String(i * paso)} stopColor={c} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${unico})`} />
      </Svg>
    </View>
  );
}
