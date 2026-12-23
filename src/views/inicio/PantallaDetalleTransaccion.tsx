import React, { useState } from "react";
import { View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { compartirComprobantePdf } from "../../utils/comprobante";
import { fechaHora, soles } from "../../utils/formato";
import { espacios, neutros } from "../../ui/tokens";
import {
  Aparece,
  Aviso,
  BotonDegradado,
  EncabezadoApp,
  FilaDato,
  Hoja,
  OpcionHoja,
  Pantalla,
  useDialogos,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

/** Detalle de un movimiento con su comprobante en PDF. */
/** Nombre del tipo de movimiento para mostrar («transferencia» → «Transferencia»). */
const TIPOS: Record<string, string> = {
  transferencia: "Transferencia",
  recarga: "Recarga de saldo",
  pago: "Pago",
  servicio: "Pago de servicio",
  recarga_celular: "Recarga de celular",
  deposito: "Depósito",
  retiro: "Retiro",
  meta: "Abono a meta",
};
const nombreTipo = (t: string) =>
  TIPOS[t.toLowerCase()] ?? (t ? t.charAt(0).toUpperCase() + t.slice(1).replace(/_/g, " ") : "—");

const PantallaDetalleTransaccion = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { avisar } = useDialogos();
  const { transaction: tx } = route.params || {};
  const [compartiendo, setCompartiendo] = useState(false);

  const encabezado = (
    <EncabezadoApp titulo="Detalle del movimiento" onAtras={() => navigation.goBack()} />
  );

  if (!tx) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          icono="search-outline"
          mensaje="No encontramos este movimiento."
          accion="Volver"
          onAccion={() => navigation.goBack()}
        />
      </Pantalla>
    );
  }

  const ingreso = tx.direccion === "ingreso";
  const otro = tx.otro_usuario_nombre || "FlashPay";
  const monto = soles(tx.monto);
  const filas = [
    { etiqueta: ingreso ? "De" : "Para", valor: otro },
    { etiqueta: "Tipo", valor: nombreTipo(String(tx.tipo || "")) },
    { etiqueta: "Fecha y hora", valor: fechaHora(tx.fecha) },
    { etiqueta: "N.º de operación", valor: `TX-${tx.id_transaccion}` },
    { etiqueta: "Descripción", valor: tx.descripcion || "" },
  ].filter((f) => f.valor);

  const compartir = async () => {
    setCompartiendo(true);
    try {
      await compartirComprobantePdf({ titulo: "Comprobante de operación", monto, filas });
    } catch {
      avisar({ tipo: "error", titulo: "No se pudo compartir", mensaje: "Inténtalo de nuevo en un momento." });
    } finally {
      setCompartiendo(false);
    }
  };

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja className="items-center" relleno={espacios.xxl}>
          <View className={`h-[72px] w-[72px] items-center justify-center rounded-full ${ingreso ? "bg-exito-suave" : "bg-peligro-suave"}`}>
            <Ionicons name={ingreso ? "arrow-down" : "arrow-up"} size={34} color={ingreso ? paleta.exito : paleta.peligro} />
          </View>
          <Text className={`mt-3 text-[32px] font-extrabold ${ingreso ? "text-exito" : "text-tinta"}`}>
            {ingreso ? "+" : "−"} {monto}
          </Text>
          <View className="mt-2 flex-row items-center gap-1.5">
            <Ionicons name="checkmark-circle" size={16} color={paleta.exito} />
            <Text className="text-[14px] font-bold text-exito">Operación exitosa</Text>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja>
          {filas.map((f, i) => (
            <FilaDato key={f.etiqueta} etiqueta={f.etiqueta} valor={f.valor} separador={i < filas.length - 1} />
          ))}
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <BotonDegradado texto="Compartir comprobante" icono="share-social-outline" onPress={compartir} cargando={compartiendo} />
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.s}>
          <OpcionHoja
            icono="help-buoy-outline"
            texto="Reportar un problema"
            detalle="Abre un ticket con soporte"
            onPress={() => navigation.navigate("SupportTicket", { transactionId: tx.id_transaccion })}
          />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

export default PantallaDetalleTransaccion;
