import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { espacios, neutros } from "../../ui/tokens";
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, Hoja, Pantalla, useDialogos } from "../../components/ui";

const TEMAS = ["Envío o cobro", "Recarga o pago", "Mi cuenta", "Otro"].map((t) => ({ valor: t, texto: t }));

/** Escribir a soporte; puede venir enlazado a una operación del historial. */
const PantallaTicketSoporte = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { avisar } = useDialogos();
  const idTx = route.params?.transactionId;
  const [tema, setTema] = useState<string | null>(idTx ? "Envío o cobro" : null);
  const [asunto, setAsunto] = useState(idTx ? `Problema con la operación #${idTx}` : "");
  const [mensaje, setMensaje] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const errores = {
    asunto: asunto.trim().length < 5 ? "Escribe un asunto de al menos 5 caracteres" : undefined,
    mensaje: mensaje.trim().length < 10 ? "Cuéntanos un poco más (al menos 10 caracteres)" : undefined,
  };

  const enviar = async () => {
    setIntentado(true);
    if (errores.asunto || errores.mensaje) {
      hapticFeedback.warning();
      return;
    }
    setEnviando(true);
    try {
      const r = await api.post("/api/support", {
        asunto: (tema && tema !== "Otro" ? `[${tema}] ` : "") + asunto.trim(),
        mensaje: mensaje.trim(),
        id_transaccion: idTx,
      });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      await avisar({
        tipo: "exito",
        titulo: "Recibimos tu mensaje",
        mensaje: `${r.data.id_ticket ? `Tu número de caso es ${r.data.id_ticket}. ` : ""}Te responderemos a tu correo lo antes posible.`,
      });
      navigation.goBack();
    } catch (e: any) {
      hapticFeedback.error();
      avisar({ tipo: "error", titulo: "No se pudo enviar", mensaje: e?.response?.data?.message || "Revisa tu conexión e inténtalo de nuevo." });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Escribir a soporte" subtitulo="Te respondemos en tu correo" onAtras={() => navigation.goBack()} />}
      pie={<BotonDegradado texto="Enviar mensaje" icono="send-outline" onPress={enviar} cargando={enviando} />}
    >
      {/* Todo va en una hoja que se monta sobre la cabecera, como en CrucePass. */}
      <Aparece>
        <Hoja relleno={espacios.xl}>
          {idTx ? (
            <View style={estilos.enlace}>
              <Ionicons name="link-outline" size={18} color={colors.primary} />
              <Text style={estilos.textoEnlace}>Sobre la operación #{idTx}</Text>
            </View>
          ) : null}
          <Text style={estilos.etiquetaTema}>Tema</Text>
          <View style={{ marginBottom: espacios.l }}>
            <Chips opciones={TEMAS} valor={tema} onCambiar={setTema} />
          </View>
          <Campo
            etiqueta="Asunto"
            icono="create-outline"
            placeholder="Ej. No me llegó una transferencia"
            value={asunto}
            onChangeText={setAsunto}
            maxLength={100}
            error={intentado && errores.asunto}
          />
          <Campo
            etiqueta="Mensaje"
            icono="chatbox-ellipses-outline"
            placeholder="Cuéntanos qué pasó, cuándo y el monto"
            value={mensaje}
            onChangeText={setMensaje}
            multiline
            maxLength={2000}
            style={estilos.mensaje}
            error={intentado && errores.mensaje}
          />
          <Text style={estilos.contador}>{mensaje.length}/2000</Text>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  etiquetaTema: { fontSize: 14, fontWeight: "700", color: neutros.tinta, marginBottom: espacios.s },
  enlace: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: "#EDE9FE", borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, marginBottom: espacios.m },
  textoEnlace: { color: colors.primary, fontWeight: "700", fontSize: 13.5 },
  mensaje: { minHeight: 100, textAlignVertical: "top", paddingTop: 10 },
  contador: { alignSelf: "flex-end", fontSize: 12, color: neutros.gris },
});

export default PantallaTicketSoporte;
