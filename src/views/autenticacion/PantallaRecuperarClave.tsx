import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { espacios, neutros } from "../../ui/tokens";
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, IconoMarca, Pantalla, Pulsa, useDialogos } from "../../components/ui";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Olvidé mi contraseña: deja el pedido para que soporte ayude a la persona. */
const PantallaRecuperarClave = () => {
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
            <View style={estilos.centro}>
              <View style={estilos.exito}>
                <Ionicons name="mail-open-outline" size={34} color={colors.success} />
              </View>
              <Text style={estilos.titulo} accessibilityRole="header">
                Pedido recibido
              </Text>
              <Text style={estilos.texto}>{listo}</Text>
            </View>
          </Hoja>
          <View style={{ height: espacios.l }} />
          <BotonDegradado texto="Volver al ingreso" icono="log-in-outline" onPress={() => navigation.goBack()} />
        </Aparece>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl}>
              <View style={estilos.cabecera}>
                <IconoMarca icono="key-outline" />
                <Text style={estilos.explica}>Escribe tu correo y nuestro equipo te ayudará a crear una nueva contraseña.</Text>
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
            <Pulsa accessibilityLabel="Volver al ingreso" onPress={() => navigation.goBack()} style={estilos.volver}>
              <Text style={estilos.textoVolver}>¿La recordaste? Volver al ingreso</Text>
            </Pulsa>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  cabecera: { flexDirection: "row", alignItems: "center", gap: espacios.m, marginBottom: espacios.l },
  explica: { flex: 1, fontSize: 14, color: neutros.gris, lineHeight: 20 },
  centro: { alignItems: "center", gap: espacios.s },
  exito: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#DCFCE7", alignItems: "center", justifyContent: "center" },
  titulo: { fontSize: 19, fontWeight: "800", color: neutros.tinta },
  texto: { fontSize: 14.5, color: neutros.gris, textAlign: "center", lineHeight: 21 },
  volver: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  textoVolver: { color: colors.primary, fontWeight: "700", fontSize: 14.5 },
});

export default PantallaRecuperarClave;
