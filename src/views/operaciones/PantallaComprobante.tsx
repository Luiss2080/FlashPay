import React, { useState } from "react";
import { Image, View } from "react-native";
import { Text } from "../../components/ui/Texto";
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
import { useTema } from "../../ui/tema";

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
  const { paleta } = useTema();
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
        <View className="overflow-hidden rounded-b-[28px] py-[72px]">
          <FondoDegradado colores={degradados.boton} id="comprobante-cabecera" />
          <Aparece style={{ alignItems: "center" }}>
            {pendiente ? (
              <View className="h-[84px] w-[84px] items-center justify-center rounded-full border-4 border-white/60 bg-ambar">
                <Ionicons name="time" size={44} color={colors.onSecondary} />
              </View>
            ) : (
              <Image
                source={fallida ? ilustraciones.operacionFallida : ilustraciones.operacionExitosa}
                style={{ width: 128, height: 128, borderRadius: 64, backgroundColor: "#FFFFFF" }}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            )}
            <Text className="mt-3 text-2xl font-extrabold text-white" accessibilityRole="header">
              {pendiente ? "Operación en proceso" : fallida ? "No se completó" : "¡Listo!"}
            </Text>
            <Text className="mt-1 text-[14.5px] text-white/[0.88]">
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
          <Text className="text-center text-[13px] text-gris">Monto</Text>
          <Text className="mb-2 text-center text-[34px] font-extrabold text-tinta">{monto}</Text>
          {filas.map((f, i) => (
            <FilaDato key={f.etiqueta} etiqueta={f.etiqueta} valor={f.valor} separador={i < filas.length - 1} />
          ))}
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <BotonDegradado texto="Compartir comprobante" icono="share-social-outline" onPress={compartir} cargando={compartiendo} />
      </Aparece>
      <Aparece indice={3}>
        <Pulsa accessibilityLabel="Volver al inicio" onPress={alInicio} className="h-[52px] flex-row items-center justify-center gap-2 rounded-pildora border-[1.5px] border-linea bg-superficie">
          <Ionicons name="home-outline" size={20} color={paleta.marca} />
          <Text className="text-[15px] font-bold text-marca">Volver al inicio</Text>
        </Pulsa>
      </Aparece>
    </Pantalla>
  );
};

export default PantallaComprobante;
