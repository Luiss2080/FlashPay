import React from "react";
import { Text } from "./Texto";
import { Ionicons } from "@expo/vector-icons";

import { IconoMarca } from "./IconoMarca";
import { Pulsa } from "./Pulsa";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  onPress: () => void;
  variante?: "marca" | "acento";
  /** Clases extra (por ejemplo el ancho en una grilla). Por defecto ocupa su parte de la fila. */
  className?: string;
};

/** Tarjeta cuadrada con ícono de marca y título corto (equivale a `AccesoRapido`). */
export function AccesoRapido({ icono, titulo, onPress, variante, className = "flex-1" }: Props) {
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={titulo}
      className={`${className} min-h-[96px] items-center justify-center rounded-boton bg-superficie px-1 py-3 shadow-suave`}
    >
      <IconoMarca icono={icono} tamano={44} variante={variante} />
      <Text className="mt-2 text-center text-[12.5px] font-bold text-tinta" numberOfLines={2}>
        {titulo}
      </Text>
    </Pulsa>
  );
}
