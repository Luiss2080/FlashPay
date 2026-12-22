import React from "react";
import { ActivityIndicator, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { degradados, radios } from "../../ui/tokens";
import { FondoDegradado } from "./FondoDegradado";
import { Pulsa } from "./Pulsa";

type Props = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
  style?: StyleProp<ViewStyle>;
  /** «acento» (ámbar con texto oscuro) para fondos morados. */
  variante?: "marca" | "acento";
};

/** Botón principal en píldora con el degradado de marca (equivale a `BotonPrincipal`). */
export function BotonDegradado({ texto, onPress, icono, cargando, deshabilitado, style, variante = "marca" }: Props) {
  const inactivo = deshabilitado || cargando;
  const acento = variante === "acento";
  const tinta = acento ? colors.onSecondary : "#FFFFFF";
  return (
    <Pulsa
      onPress={onPress}
      disabled={inactivo}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      style={[estilos.boton, inactivo && estilos.inactivo, style]}
    >
      <FondoDegradado colores={acento ? degradados.acento : degradados.boton} id={acento ? "boton-acento" : "boton-degradado"} radio={radios.pildora} horizontal />
      <View style={estilos.fila}>
        {cargando ? (
          <ActivityIndicator color={tinta} />
        ) : (
          <>
            {icono ? <Ionicons name={icono} size={20} color={tinta} style={estilos.icono} /> : null}
            <Text style={[estilos.texto, { color: tinta }]}>{texto}</Text>
          </>
        )}
      </View>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  boton: {
    height: 54,
    borderRadius: radios.pildora,
    overflow: "hidden",
    justifyContent: "center",
  },
  inactivo: { opacity: 0.6 },
  fila: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  icono: { marginRight: 8 },
  texto: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});
