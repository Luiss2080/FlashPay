import React from "react";
import { View } from "react-native";

import { Skeleton } from "../common/Skeleton";
import { espacios } from "../../ui/tokens";
import { Hoja } from "./Hoja";

/** Esqueleto de una lista de filas mientras carga. */
export function CargandoLista({ filas = 5 }: { filas?: number }) {
  return (
    <Hoja relleno={espacios.m}>
      {Array.from({ length: filas }, (_, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center", paddingVertical: espacios.s }}>
          <Skeleton variant="circle" width={40} height={40} />
          <View style={{ flex: 1, marginLeft: espacios.m }}>
            <Skeleton width="60%" height={14} style={{ marginBottom: 6 }} />
            <Skeleton width="40%" height={12} />
          </View>
          <Skeleton width={64} height={14} />
        </View>
      ))}
    </Hoja>
  );
}
