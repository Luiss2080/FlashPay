import React from "react";
import { Pressable, View } from "react-native";
import { Text } from "./Texto";

type Props = {
  titulo: string;
  /** Texto del enlace a la derecha, por ejemplo «Ver todo». */
  accion?: string;
  onAccion?: () => void;
};

/** Título de sección con la barra vertical de acento (equivale a `TituloSeccion`). */
export function TituloSeccion({ titulo, accion, onAccion }: Props) {
  return (
    <View className="mb-3 flex-row items-center">
      <View className="mr-2 h-[18px] w-1 rounded-sm bg-ambar" />
      <Text accessibilityRole="header" className="flex-1 text-seccion font-bold text-tinta">
        {titulo}
      </Text>
      {accion && onAccion ? (
        <Pressable accessibilityRole="button" onPress={onAccion} hitSlop={8}>
          <Text className="text-[14px] font-bold text-marca">{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
