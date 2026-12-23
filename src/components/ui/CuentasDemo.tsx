import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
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
    <View className="my-4">
      <View className="mb-2 flex-row items-center gap-1.5">
        <Ionicons name="flash" size={14} color={colors.secondary} />
        <Text className="text-[12.5px] font-bold tracking-wide text-gris">Acceso rápido de prueba</Text>
      </View>
      {/* Fila que pasa a la línea siguiente si no caben (en web, un ScrollView horizontal
          se desplazaba al tocar y cortaba el primer chip). */}
      <View className="flex-row flex-wrap gap-2">
        {cuentas.map((c) => {
          const activa = c.email === elegida;
          return (
            <Pulsa
              key={c.email}
              accessibilityLabel={`Rellenar con la cuenta de ${c.etiqueta}`}
              accessibilityState={{ selected: activa }}
              onPress={() => onElegir(c)}
              className={`flex-row items-center gap-2 rounded-pildora border-[1.5px] py-2 pl-2 pr-3.5 ${
                activa ? "border-marca bg-[#F3EEFF]" : "border-linea bg-white"
              }`}
            >
              <View className={`h-[30px] w-[30px] items-center justify-center rounded-full ${activa ? "bg-marca" : "bg-[#EDE7FB]"}`}>
                <Ionicons name={c.icono} size={16} color={activa ? "#FFFFFF" : colors.primary} />
              </View>
              <View>
                <Text className={`text-[13.5px] font-extrabold ${activa ? "text-marca" : "text-tinta"}`}>{c.etiqueta}</Text>
                <Text className={`mt-px text-[11.5px] ${activa ? "text-[#5B3FA8]" : "text-gris"}`} numberOfLines={1}>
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
