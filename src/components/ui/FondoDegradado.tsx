import React from "react";
import { StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

type Props = {
  colores: readonly string[];
  /** Identificador único del degradado dentro de la pantalla. */
  id: string;
  radio?: number;
  /** Dirección: diagonal (por defecto) o horizontal. */
  horizontal?: boolean;
};

/** Relleno con degradado que ocupa todo su contenedor (va detrás del contenido). */
export function FondoDegradado({ colores, id, radio = 0, horizontal = false }: Props) {
  const paso = colores.length > 1 ? 1 / (colores.length - 1) : 1;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2={horizontal ? "0" : "1"}>
          {colores.map((c, i) => (
            <Stop key={c + i} offset={String(i * paso)} stopColor={c} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" rx={radio} ry={radio} fill={`url(#${id})`} />
    </Svg>
  );
}
