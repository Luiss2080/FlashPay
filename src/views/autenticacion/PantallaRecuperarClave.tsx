import React, { useState } from "react";
import { View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { espacios, neutros } from "../../ui/tokens";
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, IconoMarca, Pantalla, Pulsa, useDialogos } from "../../components/ui";
import { useTema } from "../../ui/tema";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Olvidé mi contraseña: deja el pedido para que soporte ayude a la persona. */
const PantallaRecuperarClave = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { avisar } = useDialogos();
  const [correo, setCorreo] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState<string | null>(null);

  const error = !CORREO.test(correo.trim()) ? "Escribe el correo con el que te registraste" : undefined;

  const enviar = async () => {
    setIntentado(true);
    if (error) {
      hapticFeedback.warning();
      return;
    }
    setEnviando(true);
    try {
      const r = await api.post("/auth/forgot-password", { email: correo.trim() });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      setListo(r.data.message);
    } catch (e: any) {
      hapticFeedback.error();
      avisar({ tipo: "error", titulo: "No se pudo enviar", mensaje: e?.response?.data?.message || "Revisa tu conexión e inténtalo de nuevo." });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Recuperar contraseña" subtitulo="Te ayudamos a volver a entrar" onAtras={() => navigation.goBack()} />}>
      {listo ? (
        <Aparece>
          <Hoja relleno={espacios.xl}>
            <View className="items-center gap-2">
              <View className="h-[72px] w-[72px] items-center justify-center rounded-full bg-exito-suave">
                <Ionicons name="mail-open-outline" size={34} color={paleta.exito} />
              </View>
              <Text className="text-[19px] font-extrabold text-tinta" accessibilityRole="header">
                Pedido recibido
              </Text>
              <Text className="text-center text-[14.5px] leading-[21px] text-gris">{listo}</Text>
            </View>
          </Hoja>
          <View style={{ height: espacios.l }} />
          <BotonDegradado texto="Volver al ingreso" icono="log-in-outline" onPress={() => navigation.goBack()} />
        </Aparece>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl}>
              <View className="mb-4 flex-row items-center gap-3">
                <IconoMarca icono="key-outline" />
                <Text className="flex-1 text-[14px] leading-5 text-gris">Escribe tu correo y nuestro equipo te ayudará a crear una nueva contraseña.</Text>
              </View>
              <Campo
                etiqueta="Correo electrónico"
                icono="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
                value={correo}
                onChangeText={setCorreo}
                onSubmitEditing={enviar}
                returnKeyType="send"
                error={intentado && error}
              />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <BotonDegradado texto="Enviar" icono="send-outline" onPress={enviar} cargando={enviando} />
          </Aparece>
          <Aparece indice={2}>
            <Pulsa accessibilityLabel="Volver al ingreso" onPress={() => navigation.goBack()} className="min-h-[48px] items-center justify-center">
              <Text className="text-[14.5px] font-bold text-marca">¿La recordaste? Volver al ingreso</Text>
            </Pulsa>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
};

export default PantallaRecuperarClave;
