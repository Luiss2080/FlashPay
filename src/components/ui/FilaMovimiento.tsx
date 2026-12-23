import React from "react";
import { View } from "react-native";
import { Text } from "./Texto";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { fechaCorta, soles } from "../../utils/formato";
import { Pulsa } from "./Pulsa";
import { useTema } from "../../ui/tema";

type Props = {
  /** Movimiento tal como lo devuelve /api/home-data o /api/transactions. */
  movimiento: any;
  onPress?: () => void;
  separador?: boolean;
};

/** Fila de un movimiento: flecha de ingreso o egreso, contraparte, tipo, fecha y monto. */
export function FilaMovimiento({ movimiento: tx, onPress, separador }: Props) {
  const { paleta } = useTema();
  const ingreso = tx.direccion === "ingreso";
  // Recargas, servicios y depósitos son contigo mismo: se muestra su descripción.
  const propia = tx.id_emisor !== undefined && String(tx.id_emisor) === String(tx.id_receptor);
  const nombre = (propia && String(tx.descripcion || "").replace(/^Ejemplo:\s*/, "")) || tx.otro_usuario_nombre || "FlashPay";
  const monto = soles(tx.monto);
  return (
    <Pulsa
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel={`${nombre}, ${ingreso ? "recibiste" : "enviaste"} ${monto}, ${fechaCorta(tx.fecha)}`}
      className={`min-h-[64px] flex-row items-center p-3 ${separador ? "border-t border-linea" : ""}`}
    >
      <View className={`h-10 w-10 items-center justify-center rounded-full ${ingreso ? "bg-exito-suave" : "bg-peligro-suave"}`}>
        <Ionicons name={ingreso ? "arrow-down" : "arrow-up"} size={18} color={ingreso ? paleta.exito : paleta.peligro} />
      </View>
      <View className="ml-3 flex-1">
        <Text className="text-[15px] font-bold text-tinta" numberOfLines={1}>
          {nombre}
        </Text>
        <Text className="mt-0.5 text-[12.5px] capitalize text-gris" numberOfLines={1}>
          {[tx.tipo, fechaCorta(tx.fecha)].filter(Boolean).join(" · ")}
        </Text>
      </View>
      <Text className={`ml-2 text-[15px] font-extrabold ${ingreso ? "text-exito" : "text-peligro"}`}>
        {ingreso ? "+" : "−"} {monto}
      </Text>
    </Pulsa>
  );
}
