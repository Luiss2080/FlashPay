import React from "react";
import { Linking, View } from "react-native";
import { Text } from "./Texto";
import { FontAwesome6 } from "@expo/vector-icons";

import { REDES } from "../../config/redes";
import { useDialogos } from "./Dialogos";
import { Pulsa } from "./Pulsa";

/** Fila «Síguenos en redes» con los íconos reales de cada red (FontAwesome 6, estilo de marca). */
const Redes = () => {
  const { avisar } = useDialogos();

  const abrir = async (etiqueta: string, url: string) => {
    if (!url) {
      await avisar({ titulo: "Muy pronto", mensaje: `Nuestro perfil de ${etiqueta} todavía no está disponible.`, icono: "time-outline" });
      return;
    }
    try {
      await Linking.openURL(url);
    } catch {
      await avisar({ tipo: "error", titulo: "No se pudo abrir el enlace", mensaje: "Inténtalo de nuevo en un momento." });
    }
  };

  return (
    <View className="mt-5 items-center gap-2.5">
      <Text className="text-[13px] font-extrabold text-gris">Síguenos en redes</Text>
      <View className="flex-row gap-3">
        {REDES.map((r) => (
          <Pulsa
            key={r.clave}
            accessibilityRole="link"
            accessibilityLabel={`FlashPay en ${r.etiqueta}`}
            onPress={() => abrir(r.etiqueta, r.url)}
            className="h-[46px] w-[46px] items-center justify-center rounded-pildora shadow-suave"
            style={{ backgroundColor: r.color }}
          >
            <FontAwesome6 name={r.icono as any} size={19} color="#FFFFFF" brand />
          </Pulsa>
        ))}
      </View>
    </View>
  );
};

export default Redes;
