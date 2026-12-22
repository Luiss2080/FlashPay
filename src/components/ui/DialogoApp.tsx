import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { espacios, neutros, radios } from "../../ui/tokens";
import { BotonDegradado } from "./BotonDegradado";
import { Hoja } from "./Hoja";
import { IconoMarca } from "./IconoMarca";

type Props = {
  visible: boolean;
  titulo: string;
  mensaje?: string;
  icono?: keyof typeof Ionicons.glyphMap;
  textoAceptar?: string;
  onAceptar: () => void;
  /** Si se indica, aparece un botón secundario «Cancelar». */
  textoCancelar?: string;
  onCancelar?: () => void;
};

/** Diálogo centrado con el estilo de la app, en lugar de Alert.alert (equivale a `DialogoApp`). */
export function DialogoApp({
  visible,
  titulo,
  mensaje,
  icono = "information-circle-outline",
  textoAceptar = "Aceptar",
  onAceptar,
  textoCancelar,
  onCancelar,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancelar ?? onAceptar}>
      <View style={estilos.velo}>
        <Hoja style={estilos.hoja} relleno={espacios.xxl}>
          <View style={estilos.centro}>
            <IconoMarca icono={icono} tamano={56} />
            <Text accessibilityRole="header" style={estilos.titulo}>
              {titulo}
            </Text>
            {mensaje ? <Text style={estilos.mensaje}>{mensaje}</Text> : null}
          </View>
          <BotonDegradado texto={textoAceptar} onPress={onAceptar} style={estilos.aceptar} />
          {textoCancelar && onCancelar ? (
            <Pressable accessibilityRole="button" onPress={onCancelar} style={estilos.cancelar}>
              <Text style={estilos.textoCancelar}>{textoCancelar}</Text>
            </Pressable>
          ) : null}
        </Hoja>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  velo: {
    flex: 1,
    backgroundColor: "rgba(14,27,44,0.55)",
    justifyContent: "center",
    padding: espacios.xxl,
  },
  hoja: { borderRadius: radios.tarjeta },
  centro: { alignItems: "center" },
  titulo: { marginTop: espacios.m, fontSize: 19, fontWeight: "800", color: neutros.tinta, textAlign: "center" },
  mensaje: { marginTop: espacios.s, fontSize: 15, color: neutros.gris, textAlign: "center", lineHeight: 21 },
  aceptar: { marginTop: espacios.xl },
  cancelar: { marginTop: espacios.m, alignItems: "center", padding: espacios.s },
  textoCancelar: { color: colors.primary, fontWeight: "700", fontSize: 15 },
});
