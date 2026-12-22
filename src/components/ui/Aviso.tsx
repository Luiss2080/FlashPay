import React from "react";
import { Image, ImageSourcePropType, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { espacios, neutros } from "../../ui/tokens";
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
    <Hoja style={estilos.hoja}>
      <View style={estilos.contenido} accessible accessibilityLabel={mensaje}>
        {imagen ? (
          <Image source={imagen} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
        ) : (
          <IconoMarca icono={icono} tamano={56} />
        )}
        <Text style={estilos.mensaje}>{mensaje}</Text>
      </View>
      {accion && onAccion ? (
        <Pulsa onPress={onAccion} accessibilityLabel={accion} style={estilos.boton}>
          <Text style={estilos.textoBoton}>{accion}</Text>
        </Pulsa>
      ) : null}
    </Hoja>
  );
}

const estilos = StyleSheet.create({
  hoja: { alignItems: "center", paddingVertical: espacios.xxl },
  contenido: { alignItems: "center" },
  imagen: { width: 150, height: 150 },
  mensaje: { marginTop: espacios.m, fontSize: 15, color: neutros.gris, textAlign: "center" },
  boton: {
    marginTop: espacios.l,
    backgroundColor: colors.secondary,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  textoBoton: { color: colors.onSecondary, fontWeight: "700", fontSize: 14 },
});
