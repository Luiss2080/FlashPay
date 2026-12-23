import React, { useState } from "react";
import { Pressable, Text, TextInput, TextInputProps, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { neutros } from "../../ui/tokens";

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
    <View className="mb-3">
      <Text className="mb-1.5 ml-1 text-[13px] font-semibold text-tinta">{etiqueta}</Text>
      {/* Texto largo: la caja crece y deja de ser una píldora. */}
      <View
        className={`flex-row border-[1.5px] bg-fondo pl-1.5 pr-3.5 ${
          resto.multiline ? "min-h-[120px] items-start rounded-boton py-2" : "h-[54px] items-center rounded-pildora"
        }`}
        style={{ borderColor: borde }}
      >
        <View className="h-10 w-10 items-center justify-center rounded-full bg-marca-suave">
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
          className="ml-2.5 min-w-0 flex-1 py-0 text-[15px] text-tinta"
          style={style}
        />
        {secreto ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onPress={() => setVisible((v) => !v)}
            hitSlop={10}
            className="p-1"
          >
            <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={20} color={neutros.gris} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text className="ml-3 mt-1 text-[12px] font-semibold text-peligro" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
