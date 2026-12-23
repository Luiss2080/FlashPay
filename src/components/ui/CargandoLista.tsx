import React from "react";
import { View } from "react-native";

import { Skeleton } from "../common/Skeleton";
import { espacios } from "../../ui/tokens";
import { Hoja } from "./Hoja";

/** Esqueleto con brillo de una lista de filas mientras carga. */
export function CargandoLista({ filas = 5 }: { filas?: number }) {
  return (
    <Hoja relleno={espacios.m}>
      {Array.from({ length: filas }, (_, i) => (
        <View key={i} className="flex-row items-center py-2">
          <Skeleton variant="circle" width={40} height={40} />
          <View className="ml-3 flex-1">
            <Skeleton width="60%" height={14} className="mb-1.5" />
            <Skeleton width="40%" height={12} />
          </View>
          <Skeleton width={64} height={14} />
        </View>
      ))}
    </Hoja>
  );
}
