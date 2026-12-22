import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { espacios, neutros, radios } from "../../ui/tokens";

type Props = TextInputProps & {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  error?: string | false;
  /** Muestra el ojo para ver u ocultar el texto (contraseñas). */
  secreto?: boolean;
};

/** Campo en píldora con ícono, etiqueta y mensaje de error (equivale a `Campo`). */
export function Campo({ etiqueta, icono, error, secreto, style, ...resto }: Props) {
  const [visible, setVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const borde = error ? colors.error : enfocado ? colors.primary : neutros.linea;

  return (
    <View style={estilos.bloque}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <View style={[estilos.caja, resto.multiline && estilos.cajaVarias, { borderColor: borde }]}>
        <View style={estilos.circulo}>
          <Ionicons name={icono} size={18} color={colors.primary} />
        </View>
        <TextInput
          accessibilityLabel={etiqueta}
          placeholderTextColor={neutros.gris}
          secureTextEntry={secreto && !visible}
          autoCapitalize={secreto ? "none" : resto.autoCapitalize}
          {...resto}
          onFocus={(e) => {
            setEnfocado(true);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            setEnfocado(false);
            resto.onBlur?.(e);
          }}
          style={[estilos.entrada, style]}
        />
        {secreto ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onPress={() => setVisible((v) => !v)}
            hitSlop={10}
            style={estilos.ojo}
          >
            <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={20} color={neutros.gris} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={estilos.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { marginBottom: espacios.m },
  etiqueta: { fontSize: 13, fontWeight: "600", color: neutros.tinta, marginBottom: 6, marginLeft: 4 },
  caja: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: neutros.fondoClaro,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    paddingLeft: 6,
    paddingRight: 14,
    height: 54,
  },
  // Texto largo: la caja crece y deja de ser una píldora.
  cajaVarias: { height: undefined, minHeight: 120, alignItems: "flex-start", borderRadius: radios.boton, paddingVertical: 8 },
  circulo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EDE9FE",
    alignItems: "center",
    justifyContent: "center",
  },
  entrada: { flex: 1, fontSize: 15, color: neutros.tinta, marginLeft: 10, paddingVertical: 0 },
  ojo: { padding: 4 },
  error: { color: colors.error, fontSize: 12, marginTop: 4, marginLeft: 12, fontWeight: "600" },
});
