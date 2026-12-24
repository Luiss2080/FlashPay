import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../../components/ui/Texto";
import { colors } from "../../../utils/theme";
import { getAvatarColor, getInitials } from "../../../utils/avatarUtils";
import { soles } from "../../../utils/formato";
import { tarjetas } from "../../../ui/imagenes";
import { BotonRedondo, ContadorAnimado, Hoja, IconoMarca, ImagenFondo, Pulsa } from "../../../components/ui";
import { useTema } from "../../../ui/tema";

/** Tarjeta FlashPay con el saldo (se puede ocultar) y el botón «Pagar con QR». */
export const TarjetaSaldo = ({
  saldo,
  mostrar,
  onAlternar,
  onPagarQR,
}: {
  saldo: number;
  mostrar: boolean;
  onAlternar: () => void;
  onPagarQR: () => void;
}) => (
  // Tarjeta FlashPay (imagen): chip arriba a la izquierda, marca abajo a la derecha.
  // Proporción de la imagen (1012 × 638); el contenido deja libres chip y marca.
  <View className="justify-between overflow-hidden rounded-tarjeta p-4" style={{ aspectRatio: 1012 / 638, paddingBottom: "17%" }}>
    <ImagenFondo source={tarjetas.flashpay} resizeMode="stretch" accessibilityIgnoresInvertColors />
    <View className="flex-row justify-end">
      <Pulsa
        accessibilityLabel="Pagar con QR"
        onPress={onPagarQR}
        className="min-h-[44px] flex-row items-center gap-2 rounded-pildora bg-ambar px-4 py-2"
      >
        <Ionicons name="qr-code" size={18} color={colors.onSecondary} />
        <Text className="text-[15px] font-extrabold text-sobreAmbar">Pagar con QR</Text>
      </Pulsa>
    </View>
    <View className="flex-row items-center">
      <View className="flex-1">
        <Text className="text-[14px] text-white/85">Saldo disponible</Text>
        {mostrar ? (
          <ContadorAnimado
            valor={saldo}
            formato={(n) => `S/ ${n.toFixed(2)}`}
            className="mt-1 text-[32px] font-extrabold text-white"
            adjustsFontSizeToFit
            numberOfLines={1}
          />
        ) : (
          <Text className="mt-1 text-[32px] font-extrabold text-white" accessibilityLabel="Saldo oculto" numberOfLines={1}>
            S/ •••••
          </Text>
        )}
      </View>
      <BotonRedondo
        icono={mostrar ? "eye-off-outline" : "eye-outline"}
        etiqueta={mostrar ? "Ocultar saldo" : "Mostrar saldo"}
        onPress={onAlternar}
      />
    </View>
  </View>
);

/** Resumen del mes: lleva a Estadísticas. */
export const ResumenMes = ({
  mes,
  onPress,
}: {
  mes: { gastos: number; ingresos: number };
  onPress: () => void;
}) => {
  const { paleta } = useTema();
  return (
    <Pulsa accessibilityLabel="Ver estadísticas de tus gastos" onPress={onPress} className="flex-row items-center rounded-tarjeta bg-superficie p-4 shadow-suave">
      <IconoMarca icono="pie-chart-outline" tamano={44} />
      <View className="ml-3 flex-1">
        <Text className="text-[13px] text-gris">Gastaste este mes</Text>
        <ContadorAnimado valor={mes.gastos} className="text-[20px] font-extrabold text-tinta" />
        <Text className="text-[12.5px] text-exito">Ingresos: {soles(mes.ingresos)}</Text>
      </View>
      <View className="flex-row items-center gap-1">
        <Text className="text-[14px] font-bold text-marca">Estadísticas</Text>
        <Ionicons name="chevron-forward" size={18} color={paleta.marca} />
      </View>
    </Pulsa>
  );
};

/** Hasta dos promociones, en fila en tablet. */
export const PromosInicio = ({ promos, tablet, onPress }: { promos: any[]; tablet: boolean; onPress: () => void }) => (
  <View className={tablet ? "flex-row gap-3" : ""}>
    {promos.slice(0, 2).map((promo, i) => (
      <Pulsa
        key={promo.id_notificacion ?? i}
        accessibilityLabel={`Promoción: ${promo.titulo}`}
        onPress={onPress}
        className={`mb-2 flex-row items-center rounded-boton border-l-4 border-ambar bg-superficie p-4 ${tablet ? "flex-1" : ""}`}
      >
        <IconoMarca icono="gift-outline" variante="acento" />
        <View className="ml-3 flex-1">
          <Text className="text-[15px] font-bold text-tinta">{promo.titulo}</Text>
          <Text className="mt-0.5 text-[13px] text-gris" numberOfLines={2}>
            {promo.mensaje}
          </Text>
        </View>
      </Pulsa>
    ))}
  </View>
);

/** Fila de favoritos: botón «Nuevo» y los primeros contactos (más en tablet). */
export const FavoritosInicio = ({
  contactos,
  tablet,
  onNuevo,
  onEnviar,
}: {
  contactos: any[];
  tablet: boolean;
  onNuevo: () => void;
  onEnviar: (telefono: string) => void;
}) => (
  <Hoja>
    <View className={`flex-row ${tablet ? "gap-6" : "justify-between"}`}>
      <Pulsa accessibilityLabel="Nuevo envío" onPress={onNuevo} className="w-[60px] items-center">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-ambar">
          <Ionicons name="add" size={24} color={colors.onSecondary} />
        </View>
        <Text className="mt-1.5 text-center text-[12px] text-tinta">Nuevo</Text>
      </Pulsa>
      {contactos.slice(0, tablet ? 8 : 4).map((c, i) => (
        <Pulsa
          key={c.telefono ?? i}
          accessibilityLabel={`Enviar a ${c.alias}`}
          onPress={() => onEnviar(c.telefono)}
          className="w-[60px] items-center"
        >
          <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: getAvatarColor(c.alias || "") }}>
            <Text className="text-base font-extrabold text-white">{getInitials(c.alias)}</Text>
          </View>
          <Text className="mt-1.5 text-center text-[12px] text-tinta" numberOfLines={1}>
            {c.alias}
          </Text>
        </Pulsa>
      ))}
    </View>
    {contactos.length === 0 ? (
      <Text className="mt-3 text-center text-[13px] text-gris">Todavía no tienes favoritos. Se guardan al enviar.</Text>
    ) : null}
  </Hoja>
);
