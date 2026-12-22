import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { espacios, neutros, radios } from "../../ui/tokens";
import { Pulsa } from "./Pulsa";

export type CuentaDemo = {
  /** Texto corto del chip, por ejemplo «Luis». */
  etiqueta: string;
  /** Detalle debajo, por ejemplo «Con metas y saldo». */
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
  email: string;
  clave: string;
};

type Props = {
  cuentas: CuentaDemo[];
  /** Rellena el formulario; el usuario luego pulsa «Ingresar». */
  onElegir: (cuenta: CuentaDemo) => void;
  /** Email de la cuenta elegida, para marcarla. */
  elegida?: string;
};

/**
 * Fila de cuentas de prueba: al tocar una, se rellenan correo y contraseña.
 * Solo se muestra en desarrollo (__DEV__): en la app publicada no aparece.
 */
export function CuentasDemo({ cuentas, onElegir, elegida }: Props) {
  if (!__DEV__) return null;
  return (
    <View style={estilos.caja}>
      <View style={estilos.cabeza}>
        <Ionicons name="flash" size={14} color={colors.secondary} />
        <Text style={estilos.titulo}>Acceso rápido de prueba</Text>
      </View>
      <View style={estilos.fila}>
        {cuentas.map((c) => {
          const activa = c.email === elegida;
          return (
            <Pulsa
              key={c.email}
              accessibilityLabel={`Rellenar con la cuenta de ${c.etiqueta}`}
              accessibilityState={{ selected: activa }}
              onPress={() => onElegir(c)}
              style={[estilos.chip, activa && estilos.chipActivo]}
            >
              <View style={[estilos.icono, activa && estilos.iconoActivo]}>
                <Ionicons name={c.icono} size={16} color={activa ? "#FFFFFF" : colors.primary} />
              </View>
              <View>
                <Text style={[estilos.etiqueta, activa && estilos.textoActivo]}>{c.etiqueta}</Text>
                <Text style={[estilos.detalle, activa && estilos.detalleActivo]} numberOfLines={1}>
                  {c.detalle}
                </Text>
              </View>
            </Pulsa>
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { marginTop: espacios.l, marginBottom: espacios.l },
  cabeza: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: espacios.s },
  titulo: { fontSize: 12.5, fontWeight: "700", color: neutros.gris, letterSpacing: 0.3 },
  // Fila que pasa a la línea siguiente si no caben (en web, un ScrollView horizontal
  // se desplazaba al tocar y cortaba el primer chip).
  fila: { flexDirection: "row", flexWrap: "wrap", gap: espacios.s },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacios.s,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 14,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    borderColor: neutros.linea,
    backgroundColor: neutros.blanco,
  },
  chipActivo: { borderColor: colors.primary, backgroundColor: "#F3EEFF" },
  icono: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EDE7FB",
  },
  iconoActivo: { backgroundColor: colors.primary },
  etiqueta: { fontSize: 13.5, fontWeight: "800", color: neutros.tinta },
  textoActivo: { color: colors.primary },
  detalle: { fontSize: 11.5, color: neutros.gris, marginTop: 1 },
  detalleActivo: { color: "#5B3FA8" },
});
