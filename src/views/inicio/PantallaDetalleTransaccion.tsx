import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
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
        <Hoja style={estilos.resumen} relleno={espacios.xxl}>
          <View style={[estilos.icono, { backgroundColor: ingreso ? "#DCFCE7" : "#FEE2E2" }]}>
            <Ionicons name={ingreso ? "arrow-down" : "arrow-up"} size={34} color={ingreso ? colors.success : colors.error} />
          </View>
          <Text style={[estilos.monto, { color: ingreso ? colors.success : neutros.tinta }]}>
            {ingreso ? "+" : "−"} {monto}
          </Text>
          <View style={estilos.estado}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={estilos.textoEstado}>Operación exitosa</Text>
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

const estilos = StyleSheet.create({
  resumen: { alignItems: "center" },
  icono: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  monto: { fontSize: 32, fontWeight: "800", marginTop: espacios.m },
  estado: { flexDirection: "row", alignItems: "center", marginTop: espacios.s, gap: 6 },
  textoEstado: { color: colors.success, fontWeight: "700", fontSize: 14 },
});

export default PantallaDetalleTransaccion;
