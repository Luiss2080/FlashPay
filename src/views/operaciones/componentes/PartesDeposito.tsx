import React from "react";
import { Image, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../../components/ui/Texto";
import { fechaHora, soles } from "../../../utils/formato";
import { DEPOSITO_MAXIMO, estadoRecarga, formatoCodigoPago } from "../../../utils/recargas";
import { espacios } from "../../../ui/tokens";
import { Hoja, Pulsa } from "../../../components/ui";
import { useTema } from "../../../ui/tema";

/** Código de pago generado (con botón para copiarlo) o la explicación antes de generarlo. */
export const CodigoPago = ({
  codigo,
  onCopiar,
}: {
  codigo: { codigo: string; monto: number; vence?: string } | null;
  onCopiar: () => void;
}) => {
  const { paleta } = useTema();
  return codigo ? (
    <View className="items-center gap-2">
      <Text className="text-[13px] text-gris">Tu código de pago</Text>
      <Text className="text-[34px] font-extrabold tracking-[4px] text-tinta" selectable accessibilityLabel={`Código ${codigo.codigo.split("").join(" ")}`}>
        {formatoCodigoPago(codigo.codigo)}
      </Text>
      <Text className="text-center text-[13.5px] leading-[19px] text-gris">
        Págalo en efectivo en un agente o banco afiliado. Tu saldo de {soles(codigo.monto)} llega al confirmarse el pago.
        {codigo.vence ? ` Vale hasta el ${fechaHora(codigo.vence)}` : ""}
      </Text>
      <Pulsa accessibilityLabel="Copiar código" onPress={onCopiar} className="mt-2 min-h-[44px] flex-row items-center gap-1.5 rounded-full bg-marca-suave px-[18px]">
        <Ionicons name="copy-outline" size={18} color={paleta.marca} />
        <Text className="font-bold text-marca">Copiar código</Text>
      </Pulsa>
    </View>
  ) : (
    <Text className="text-center text-[13.5px] leading-[19px] text-gris">
      Genera un código para depositar en efectivo en cualquier agente o banco afiliado.
    </Text>
  );
};

/** Área para adjuntar (o cambiar) la foto del voucher, con su error. */
export const FotoVoucher = ({
  foto,
  error,
  onElegir,
}: {
  foto: { uri: string } | null;
  error?: string | false;
  onElegir: () => void;
}) => {
  const { paleta } = useTema();
  return (
    <>
      <Pulsa accessibilityLabel={foto ? "Cambiar foto del voucher" : "Adjuntar foto del voucher"} onPress={onElegir} className="min-h-[180px] items-center justify-center gap-2 overflow-hidden rounded-tarjeta border-2 border-dashed border-marca-borde bg-superficie">
        {foto ? (
          <Image source={{ uri: foto.uri }} style={{ width: "100%", height: 220 }} accessibilityIgnoresInvertColors />
        ) : (
          <>
            <Ionicons name="cloud-upload-outline" size={36} color={paleta.marca} />
            <Text className="text-[14px] font-semibold text-gris">Toca para adjuntar la foto del voucher</Text>
          </>
        )}
      </Pulsa>
      {error ? <Text className="ml-3 mt-1.5 text-[12px] font-semibold text-peligro">{error}</Text> : null}
    </>
  );
};

const PASOS_AGENTE = [
  { icono: "storefront-outline" as const, texto: "Ve a un agente o bodega afiliada", detalle: "Busca el letrero de FlashPay en la puerta." },
  { icono: "cash-outline" as const, texto: "Dile tu número y el monto", detalle: `De S/ 1 a ${soles(DEPOSITO_MAXIMO)} por vez, en efectivo.` },
  { icono: "notifications-outline" as const, texto: "Recibe el aviso", detalle: "El saldo llega al momento y te avisamos en Notificaciones." },
];

/** Recarga con agente: el número de la cuenta para dictar y los pasos. */
export const PanelAgente = ({ telefono, onCopiar }: { telefono: string; onCopiar: () => void }) => {
  const { paleta } = useTema();
  return (
    <Hoja relleno={espacios.s}>
      <View className="items-center gap-1.5 px-3 pb-2 pt-3">
        <Text className="text-[13px] text-gris">Dale este número al agente</Text>
        <Text className="text-[30px] font-extrabold tracking-[2px] text-tinta" selectable accessibilityLabel={`Tu número ${telefono.split("").join(" ")}`}>
          {telefono ? telefono.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3") : "—"}
        </Text>
        {telefono ? (
          <Pulsa
            accessibilityLabel="Copiar mi número"
            onPress={onCopiar}
            className="mt-1 min-h-[44px] flex-row items-center gap-1.5 rounded-full bg-marca-suave px-[18px]"
          >
            <Ionicons name="copy-outline" size={18} color={paleta.marca} />
            <Text className="font-bold text-marca">Copiar número</Text>
          </Pulsa>
        ) : null}
      </View>
      {PASOS_AGENTE.map((paso, i) => (
        <View key={paso.texto} className={`flex-row items-center gap-3 px-3 py-3 ${i > 0 ? "border-t border-linea" : ""}`}>
          <View className="h-9 w-9 items-center justify-center rounded-full bg-marca-suave">
            <Ionicons name={paso.icono} size={18} color={paleta.marca} />
          </View>
          <View className="flex-1">
            <Text className="text-[14.5px] font-bold text-tinta">{paso.texto}</Text>
            <Text className="text-[13px] leading-[18px] text-gris">{paso.detalle}</Text>
          </View>
        </View>
      ))}
    </Hoja>
  );
};

/** Últimas recargas por código o voucher, con su estado y la opción de cancelar las pendientes. */
export const ListaRecargas = ({ recargas, onCancelar }: { recargas: any[]; onCancelar: (rec: any) => void }) => {
  const { paleta } = useTema();
  return (
    <Hoja relleno={espacios.s}>
      {recargas.slice(0, 6).map((rec, i) => {
        const e = estadoRecarga(rec.estado);
        const [fondoEstado, textoEstado] = e.clase.split(" ");
        return (
          <View key={rec.id_recarga} className={`flex-row items-center gap-3 px-2 py-3 ${i > 0 ? "border-t border-linea" : ""}`}>
            <View className="h-10 w-10 items-center justify-center rounded-full bg-marca-suave">
              <Ionicons name={rec.metodo === "codigo" ? "barcode-outline" : "image-outline"} size={20} color={paleta.marca} />
            </View>
            <View className="flex-1">
              <Text className="text-[14.5px] font-bold text-tinta" numberOfLines={1}>
                {rec.metodo === "codigo" ? `Código ${formatoCodigoPago(rec.codigo)}` : "Voucher"}
              </Text>
              <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                {soles(rec.monto)} · {fechaHora(rec.fecha)}
              </Text>
            </View>
            <View className={`rounded-pildora px-2.5 py-1 ${fondoEstado}`}>
              <Text className={`text-[12px] font-bold ${textoEstado}`}>{e.texto}</Text>
            </View>
            {rec.estado === "pendiente" ? (
              <Pulsa accessibilityLabel={`Cancelar recarga de ${soles(rec.monto)}`} onPress={() => onCancelar(rec)} className="h-11 w-11 items-center justify-center">
                <Ionicons name="close" size={20} color={paleta.gris} />
              </Pulsa>
            ) : null}
          </View>
        );
      })}
    </Hoja>
  );
};
