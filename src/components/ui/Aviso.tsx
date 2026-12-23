import React from "react";
import { Image, ImageSourcePropType, View } from "react-native";
import { Text } from "./Texto";
import { Ionicons } from "@expo/vector-icons";

import { Hoja } from "./Hoja";
import { IconoMarca } from "./IconoMarca";
import { Pulsa } from "./Pulsa";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  mensaje: string;
  /** Texto del botón; si falta, no se muestra. */
  accion?: string;
  onAccion?: () => void;
  /** Ilustración del estado vacío; reemplaza al ícono. */
  imagen?: ImageSourcePropType;
};

/** Estado vacío o de error: ícono de marca, mensaje y una acción opcional (equivale a `Aviso`). */
export function Aviso({ icono, mensaje, accion, onAccion, imagen }: Props) {
  return (
    <Hoja className="items-center py-6">
      <View className="items-center" accessible accessibilityLabel={mensaje}>
        {imagen ? (
          <Image source={imagen} style={{ width: 150, height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        ) : (
          <IconoMarca icono={icono} tamano={56} />
        )}
        <Text className="mt-3 max-w-[440px] text-center text-[15px] text-gris">{mensaje}</Text>
      </View>
      {accion && onAccion ? (
        <Pulsa onPress={onAccion} accessibilityLabel={accion} className="mt-4 rounded-pildora bg-ambar px-[22px] py-2.5">
          <Text className="text-[14px] font-bold text-sobreAmbar">{accion}</Text>
        </Pulsa>
      ) : null}
    </Hoja>
  );
}
