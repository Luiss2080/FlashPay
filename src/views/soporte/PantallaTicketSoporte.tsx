import React, { useState } from "react";
import { View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { espacios } from "../../ui/tokens";
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, Hoja, Pantalla, useDialogos } from "../../components/ui";
import { useTema } from "../../ui/tema";

const TEMAS = ["Envío o cobro", "Recarga o pago", "Mi cuenta", "Otro"].map((t) => ({ valor: t, texto: t }));

type Categoria = "consulta" | "reclamo" | "sugerencia";
const CATEGORIAS: { valor: Categoria; texto: string }[] = [
  { valor: "consulta", texto: "Consulta" },
  { valor: "reclamo", texto: "Reclamo" },
  { valor: "sugerencia", texto: "Sugerencia" },
];

/** Escribir a soporte; puede venir enlazado a una operación del historial. */
const PantallaTicketSoporte = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { avisar } = useDialogos();
  const idTx = route.params?.transactionId ?? route.params?.transaction?.id_transaccion;
  const [categoria, setCategoria] = useState<Categoria>(route.params?.categoria ?? (idTx ? "reclamo" : "consulta"));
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
        categoria,
      });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      await avisar({
        tipo: "exito",
        titulo: "Recibimos tu mensaje",
        mensaje: `${r.data.id_ticket ? `Tu número de caso es ${r.data.id_ticket}. ` : ""}Puedes seguir su estado en «Mis reclamos y consultas».`,
        textoAceptar: "Ver mis casos",
      });
      navigation.replace("Reclamos");
    } catch (e: any) {
      hapticFeedback.error();
      avisar({ tipo: "error", titulo: "No se pudo enviar", mensaje: e?.response?.data?.message || "Revisa tu conexión e inténtalo de nuevo." });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla
      angosta
      encabezado={<EncabezadoApp titulo="Escribir a soporte" subtitulo="Sigue tu caso en la app" onAtras={() => navigation.goBack()} />}
      pie={<BotonDegradado texto="Enviar mensaje" icono="send-outline" onPress={enviar} cargando={enviando} />}
    >
      {/* Todo va en una hoja que se monta sobre la cabecera, como en CrucePass. */}
      <Aparece>
        <Hoja relleno={espacios.xl}>
          {idTx ? (
            <View className="mb-3 flex-row items-center gap-1.5 self-start rounded-pildora bg-marca-suave px-3.5 py-2">
              <Ionicons name="link-outline" size={18} color={paleta.marca} />
              <Text className="text-[13.5px] font-bold text-marca">Sobre la operación #{idTx}</Text>
            </View>
          ) : null}
          <Text className="mb-2 text-[14px] font-bold text-tinta">Tipo de mensaje</Text>
          <View className="mb-4">
            <Chips opciones={CATEGORIAS} valor={categoria} onCambiar={(c) => { hapticFeedback.selection(); setCategoria(c); }} />
          </View>
          <Text className="mb-2 text-[14px] font-bold text-tinta">Tema</Text>
          <View className="mb-4">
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
            style={{ minHeight: 100, textAlignVertical: "top", paddingTop: 10 }}
            error={intentado && errores.mensaje}
          />
          <Text className="self-end text-[12px] text-gris">{mensaje.length}/2000</Text>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

export default PantallaTicketSoporte;
