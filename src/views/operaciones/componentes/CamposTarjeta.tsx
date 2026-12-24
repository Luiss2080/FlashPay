import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../../components/ui/Texto";
import { formatoTarjeta, formatoVencimiento } from "../../../utils/tarjeta";
import { Campo } from "../../../components/ui";
import { useTema } from "../../../ui/tema";

type Errores = { tarjeta?: string | false; vence?: string | false; cvv?: string | false };

/** Número, vencimiento y CVV de la tarjeta (los datos no salen del teléfono). */
export const CamposTarjeta = ({
  tarjeta,
  vence,
  cvv,
  onTarjeta,
  onVence,
  onCvv,
  errores,
}: {
  tarjeta: string;
  vence: string;
  cvv: string;
  onTarjeta: (t: string) => void;
  onVence: (t: string) => void;
  onCvv: (t: string) => void;
  errores: Errores;
}) => {
  const { paleta } = useTema();
  return (
    <>
      <Campo
        etiqueta="Número de tarjeta"
        icono="card-outline"
        placeholder="0000 0000 0000 0000"
        keyboardType="number-pad"
        autoComplete="cc-number"
        value={tarjeta}
        onChangeText={(t) => onTarjeta(formatoTarjeta(t))}
        error={errores.tarjeta}
      />
      <View className="flex-row gap-3">
        <View style={{ flex: 1 }}>
          <Campo
            etiqueta="Vence"
            icono="calendar-outline"
            placeholder="MM/AA"
            keyboardType="number-pad"
            autoComplete="cc-exp"
            value={vence}
            onChangeText={(t) => onVence(formatoVencimiento(t))}
            error={errores.vence}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Campo
            etiqueta="CVV"
            icono="lock-closed-outline"
            placeholder="123"
            keyboardType="number-pad"
            autoComplete="cc-csc"
            secreto
            maxLength={4}
            value={cvv}
            onChangeText={(t) => onCvv(t.replace(/\D/g, ""))}
            error={errores.cvv}
          />
        </View>
      </View>
      <View className="mt-0.5 flex-row items-center gap-1.5">
        <Ionicons name="shield-checkmark-outline" size={16} color={paleta.exito} />
        <Text className="text-center text-[13.5px] leading-[19px] text-gris">Los datos de tu tarjeta no se guardan en FlashPay.</Text>
      </View>
    </>
  );
};
