import React from "react";
import { Switch, View } from "react-native";
import { Text } from "./Texto";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { neutros } from "../../ui/tokens";
import { IconoMarca } from "./IconoMarca";
import { useTema } from "../../ui/tema";

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  detalle?: string;
  valor: boolean;
  onCambiar: (v: boolean) => void;
  deshabilitado?: boolean;
  separador?: boolean;
};

/** Fila con ícono de marca, textos e interruptor (preferencias y seguridad). */
export function FilaInterruptor({ icono, titulo, detalle, valor, onCambiar, deshabilitado, separador }: Props) {
  const { paleta } = useTema();
  return (
    <View className={`min-h-[64px] flex-row items-center px-3 py-2 ${separador ? "border-t border-linea" : ""}`}>
      <IconoMarca icono={icono} tamano={40} />
      <View className="mx-3 flex-1">
        <Text className="text-[15.5px] font-bold text-tinta">{titulo}</Text>
        {detalle ? <Text className="mt-0.5 text-[13px] leading-[18px] text-gris">{detalle}</Text> : null}
      </View>
      <Switch
        value={valor}
        onValueChange={onCambiar}
        disabled={deshabilitado}
        trackColor={{ true: paleta.marca, false: paleta.linea }}
        thumbColor="#FFFFFF"
        // react-native-web pinta el círculo activo verde azulado si no se le dice otro color.
        {...({ activeThumbColor: "#FFFFFF", activeTrackColor: paleta.marca } as object)}
        accessibilityLabel={titulo}
      />
    </View>
  );
}
