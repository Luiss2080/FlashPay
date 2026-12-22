import React, { useId } from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";

import { degradados, radios } from "../../ui/tokens";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  /** Lado del cuadrado; por defecto 48. */
  tamano?: number;
  /** `acento` usa el degradado ámbar en lugar del violeta. */
  variante?: "marca" | "acento";
};

/** Ícono blanco dentro de un cuadrado redondeado con degradado (equivale a `IconoVerde`). */
export function IconoMarca({ icono, tamano = 48, variante = "marca" }: Props) {
  const [desde, hasta] = variante === "acento" ? degradados.acento : degradados.icono;
  // Id único: en web los id de SVG son globales y, con un ícono igual en una pantalla
  // oculta, Chrome no pinta el degradado (los íconos salían en blanco).
  const id = `degradado-${variante}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const radio = Math.round((radios.icono * tamano) / 48);
  return (
    <View
      style={{ width: tamano, height: tamano, alignItems: "center", justifyContent: "center" }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={tamano} height={tamano} style={{ position: "absolute" }}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={desde} />
            <Stop offset="1" stopColor={hasta} />
          </LinearGradient>
        </Defs>
        <Rect width={tamano} height={tamano} rx={radio} fill={`url(#${id})`} />
      </Svg>
      <Ionicons
        name={icono}
        size={Math.round(tamano * 0.5)}
        color={variante === "acento" ? "#2E1065" : "#FFFFFF"}
      />
    </View>
  );
}
