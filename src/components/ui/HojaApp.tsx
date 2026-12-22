import React from "react";
import { Image, ImageSourcePropType, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { espacios, neutros, radios } from "../../ui/tokens";
import { IconoMarca } from "./IconoMarca";
import { Pulsa } from "./Pulsa";

export type OpcionHojaDatos = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  detalle?: string;
  onPress: () => void;
  /** Acción destructiva (se pinta en rojo). */
  peligro?: boolean;
  /** Imagen de catálogo en lugar del ícono (por ejemplo, la categoría de un servicio). */
  imagen?: ImageSourcePropType;
};

/** Fila de opción con ícono, texto y flecha (equivale a `OpcionHoja`). */
export function OpcionHoja({ icono, texto, detalle, onPress, peligro, imagen }: OpcionHojaDatos) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto} style={estilos.opcion}>
      {peligro ? (
        <View style={estilos.iconoPeligro}>
          <Ionicons name={icono} size={22} color={colors.error} />
        </View>
      ) : imagen ? (
        <View style={estilos.cajaImagen}>
          <Image source={imagen} style={estilos.imagen} accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <IconoMarca icono={icono} tamano={42} />
      )}
      <View style={estilos.textos}>
        <Text style={[estilos.texto, peligro && { color: colors.error }]}>{texto}</Text>
        {detalle ? <Text style={estilos.detalle}>{detalle}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={neutros.gris} />
    </Pulsa>
  );
}

type Props = {
  visible: boolean;
  titulo: string;
  opciones: OpcionHojaDatos[];
  onCerrar: () => void;
};

/** Hoja inferior con opciones (equivale a `HojaApp`). Tocar fuera o «Cancelar» la cierra. */
export function HojaApp({ visible, titulo, opciones, onCerrar }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <Pressable style={estilos.velo} onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
      <View style={[estilos.hoja, { paddingBottom: bottom + espacios.l }]}>
        <View style={estilos.asa} />
        <Text accessibilityRole="header" style={estilos.titulo}>
          {titulo}
        </Text>
        {opciones.map((o, i) => (
          <OpcionHoja
            key={o.texto + i}
            {...o}
            onPress={() => {
              onCerrar();
              o.onPress();
            }}
          />
        ))}
        <Pressable accessibilityRole="button" onPress={onCerrar} style={estilos.cancelar}>
          <Text style={estilos.textoCancelar}>Cancelar</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  velo: { flex: 1, backgroundColor: "rgba(14,27,44,0.45)" },
  hoja: {
    backgroundColor: neutros.blanco,
    borderTopLeftRadius: radios.tarjeta,
    borderTopRightRadius: radios.tarjeta,
    paddingHorizontal: espacios.xl,
    paddingTop: espacios.m,
  },
  asa: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: neutros.linea },
  titulo: { fontSize: 18, fontWeight: "800", color: neutros.tinta, marginVertical: espacios.l },
  opcion: { flexDirection: "row", alignItems: "center", minHeight: 56, paddingVertical: espacios.s },
  iconoPeligro: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  cajaImagen: {
    width: 42,
    height: 42,
    borderRadius: radios.icono,
    backgroundColor: "#F5F3FF",
    alignItems: "center",
    justifyContent: "center",
  },
  imagen: { width: 38, height: 38 },
  textos: { flex: 1, marginLeft: espacios.m },
  texto: { fontSize: 15.5, fontWeight: "700", color: neutros.tinta },
  detalle: { fontSize: 13, color: neutros.gris, marginTop: 2 },
  cancelar: { marginTop: espacios.m, alignItems: "center", paddingVertical: 14 },
  textoCancelar: { fontSize: 15, fontWeight: "700", color: colors.primary },
});
