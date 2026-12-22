import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { fechaCorta, soles } from "../../utils/formato";
import { espacios, neutros } from "../../ui/tokens";
import { Pulsa } from "./Pulsa";

type Props = {
  /** Movimiento tal como lo devuelve /api/home-data. */
  movimiento: any;
  onPress?: () => void;
  separador?: boolean;
};

/** Fila de un movimiento: flecha de ingreso o egreso, contraparte, tipo, fecha y monto. */
export function FilaMovimiento({ movimiento: tx, onPress, separador }: Props) {
  const ingreso = tx.direccion === "ingreso";
  const nombre = tx.otro_usuario_nombre || "FlashPay";
  const monto = soles(tx.monto);
  return (
    <Pulsa
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel={`${nombre}, ${ingreso ? "recibiste" : "enviaste"} ${monto}, ${fechaCorta(tx.fecha)}`}
      style={[estilos.fila, separador && estilos.separador]}
    >
      <View style={[estilos.icono, { backgroundColor: ingreso ? "#DCFCE7" : "#FEE2E2" }]}>
        <Ionicons name={ingreso ? "arrow-down" : "arrow-up"} size={18} color={ingreso ? colors.success : colors.error} />
      </View>
      <View style={estilos.textos}>
        <Text style={estilos.nombre} numberOfLines={1}>
          {nombre}
        </Text>
        <Text style={estilos.detalle} numberOfLines={1}>
          {[tx.tipo, fechaCorta(tx.fecha)].filter(Boolean).join(" · ")}
        </Text>
      </View>
      <Text style={[estilos.monto, { color: ingreso ? colors.success : colors.error }]}>
        {ingreso ? "+" : "−"} {monto}
      </Text>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", padding: espacios.m, minHeight: 64 },
  separador: { borderTopWidth: 1, borderTopColor: neutros.linea },
  icono: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  textos: { flex: 1, marginLeft: espacios.m },
  nombre: { fontSize: 15, fontWeight: "700", color: neutros.tinta },
  detalle: { fontSize: 12.5, color: neutros.gris, marginTop: 2, textTransform: "capitalize" },
  monto: { fontSize: 15, fontWeight: "800", marginLeft: espacios.s },
});
