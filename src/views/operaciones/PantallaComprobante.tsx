import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { compartirComprobantePdf } from "../../utils/comprobante";
import { soles } from "../../utils/formato";
import { degradados, espacios, neutros, radios } from "../../ui/tokens";
import { ilustraciones } from "../../ui/imagenes";
import {
  Aparece,
  BotonDegradado,
  FilaDato,
  FondoDegradado,
  Hoja,
  Pantalla,
  Pulsa,
  useDialogos,
} from "../../components/ui";

/** Datos que reciben esta pantalla las operaciones al terminar bien. */
export type ParamsComprobante = {
  amount: number;
  date?: string;
  transactionId?: string | number;
  recipient?: string;
  serviceName?: string;
  /** Texto del tipo: «Transferencia», «Recarga», «Pago de servicio», «Depósito»… */
  type?: string;
  status?: "EXITOSO" | "PENDIENTE" | "FALLIDO";
  /** Detalle extra, por ejemplo el código de pago del depósito. */
  detail?: string;
};

const TITULOS: Record<string, string> = {
  TRANSFERENCIA: "Transferencia",
  RECARGA: "Recarga de celular",
  SERVICIO: "Pago de servicio",
  "PAGO SERVICIO": "Pago de servicio",
  DEPOSITO: "Depósito",
};

/** Resultado de una operación: éxito, datos y comprobante en PDF. */
const PantallaComprobante = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { avisar } = useDialogos();
  const p: ParamsComprobante = route.params || { amount: 0 };
  const [compartiendo, setCompartiendo] = useState(false);

  const pendiente = p.status === "PENDIENTE";
  const fallida = p.status === "FALLIDO";
  const tipo = TITULOS[String(p.type || "").toUpperCase()] || p.type || "Operación";
  const monto = soles(p.amount);
  const filas = [
    { etiqueta: "Operación", valor: tipo },
    { etiqueta: "Para", valor: p.recipient || "" },
    { etiqueta: "Servicio", valor: p.serviceName && p.serviceName !== p.recipient ? p.serviceName : "" },
    { etiqueta: "Fecha y hora", valor: p.date || new Date().toLocaleString("es-PE") },
    { etiqueta: "N.º de operación", valor: p.transactionId ? String(p.transactionId) : "" },
    { etiqueta: "Detalle", valor: p.detail || "" },
  ].filter((f) => f.valor);

  const compartir = async () => {
    setCompartiendo(true);
    try {
      await compartirComprobantePdf({ titulo: `Comprobante · ${tipo}`, monto, filas });
    } catch {
      avisar({ tipo: "error", titulo: "No se pudo compartir", mensaje: "Inténtalo de nuevo en un momento." });
    } finally {
      setCompartiendo(false);
    }
  };

  const alInicio = () => navigation.navigate("Home", { screen: "Inicio" });

  return (
    <Pantalla
      solape={40}
      encabezado={
        <View style={estilos.cabecera}>
          <FondoDegradado colores={degradados.boton} id="comprobante-cabecera" />
          <Aparece style={estilos.centro}>
            {pendiente ? (
              <View style={estilos.circulo}>
                <Ionicons name="time" size={44} color={colors.onSecondary} />
              </View>
            ) : (
              <Image
                source={fallida ? ilustraciones.operacionFallida : ilustraciones.operacionExitosa}
                style={estilos.ilustracion}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            )}
            <Text style={estilos.titulo} accessibilityRole="header">
              {pendiente ? "Operación en proceso" : fallida ? "No se completó" : "¡Listo!"}
            </Text>
            <Text style={estilos.subtitulo}>
              {pendiente
                ? "Te avisaremos cuando se confirme."
                : fallida
                  ? "No se movió tu dinero. Inténtalo de nuevo."
                  : `${tipo}: operación realizada con éxito`}
            </Text>
          </Aparece>
        </View>
      }
    >
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl}>
          <Text style={estilos.etiquetaMonto}>Monto</Text>
          <Text style={estilos.monto}>{monto}</Text>
          {filas.map((f, i) => (
            <FilaDato key={f.etiqueta} etiqueta={f.etiqueta} valor={f.valor} separador={i < filas.length - 1} />
          ))}
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <BotonDegradado texto="Compartir comprobante" icono="share-social-outline" onPress={compartir} cargando={compartiendo} />
      </Aparece>
      <Aparece indice={3}>
        <Pulsa accessibilityLabel="Volver al inicio" onPress={alInicio} style={estilos.secundario}>
          <Ionicons name="home-outline" size={20} color={colors.primary} />
          <Text style={estilos.textoSecundario}>Volver al inicio</Text>
        </Pulsa>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  cabecera: {
    paddingTop: 72,
    paddingBottom: 72,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  centro: { alignItems: "center" },
  // Fondo blanco: la ilustración es morada y la cabecera también.
  ilustracion: { width: 128, height: 128, borderRadius: 64, backgroundColor: "#FFFFFF" },
  circulo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.6)",
  },
  titulo: { marginTop: espacios.m, color: "#FFFFFF", fontSize: 24, fontWeight: "800" },
  subtitulo: { marginTop: 4, color: "rgba(255,255,255,0.88)", fontSize: 14.5 },
  etiquetaMonto: { fontSize: 13, color: neutros.gris, textAlign: "center" },
  monto: { fontSize: 34, fontWeight: "800", color: neutros.tinta, textAlign: "center", marginBottom: espacios.s },
  secundario: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    borderColor: neutros.linea,
    backgroundColor: neutros.blanco,
  },
  textoSecundario: { fontSize: 15, fontWeight: "700", color: colors.primary },
});

export default PantallaComprobante;
