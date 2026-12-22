import React, { useEffect, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { soles } from "../../utils/formato";
import { espacios, neutros } from "../../ui/tokens";
import {
  Aparece,
  EncabezadoApp,
  FilaDato,
  Hoja,
  IconoMarca,
  OpcionHoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from "../../components/ui";

/** Seguridad: contraseña, ingreso con huella o rostro y límites de la cuenta. */
const PantallaSeguridad = () => {
  const navigation = useNavigation<any>();
  const { avisar } = useDialogos();
  const [disponible, setDisponible] = useState<boolean | null>(null);
  const [activa, setActiva] = useState(false);
  const [limites, setLimites] = useState<{ daily_transfer: number; daily_service: number } | null>(null);

  useEffect(() => {
    (async () => {
      const hw = await LocalAuthentication.hasHardwareAsync();
      const registrada = hw && (await LocalAuthentication.isEnrolledAsync());
      setDisponible(registrada);
      setActiva((await AsyncStorage.getItem("biometricsEnabled")) === "true");
    })();
    api
      .get("/api/user/limits")
      .then((r) => r.data.status === "success" && setLimites(r.data.limits))
      .catch(() => undefined);
  }, []);

  const cambiarHuella = async (valor: boolean) => {
    if (valor) {
      // Se confirma con la huella antes de activarla, para saber que funciona.
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: "Confirma tu identidad", fallbackLabel: "Cancelar" });
      if (!r.success) {
        hapticFeedback.warning();
        return;
      }
    }
    setActiva(valor);
    await AsyncStorage.setItem("biometricsEnabled", String(valor));
    hapticFeedback.success();
  };

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Seguridad" subtitulo="Protege tu cuenta y tu dinero" onAtras={() => navigation.goBack()} />}>
      <Aparece>
        <TituloSeccion titulo="Acceso" />
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="key-outline" texto="Cambiar contraseña" detalle="Te recomendamos cambiarla cada cierto tiempo" onPress={() => navigation.navigate("ChangePassword")} />
          <View style={estilos.fila}>
            <IconoMarca icono="finger-print-outline" tamano={40} />
            <View style={estilos.textos}>
              <Text style={estilos.titulo}>Ingresar con huella o rostro</Text>
              <Text style={estilos.detalle}>
                {disponible === false
                  ? "Tu teléfono no tiene huella ni rostro registrados."
                  : "Desbloquea FlashPay sin escribir tu contraseña mientras tu sesión siga abierta."}
              </Text>
            </View>
            <Switch
              value={activa}
              onValueChange={cambiarHuella}
              disabled={!disponible}
              trackColor={{ true: colors.primary, false: neutros.linea }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Ingresar con huella o rostro"
            />
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <TituloSeccion titulo="Límites diarios" />
        <Hoja>
          <FilaDato etiqueta="Envíos a otras cuentas" valor={limites ? soles(limites.daily_transfer) : "—"} separador />
          <FilaDato etiqueta="Pago de servicios" valor={limites ? soles(limites.daily_service) : "—"} />
          <Text style={estilos.nota}>Para cambiar tus límites, escríbenos y lo revisamos contigo.</Text>
        </Hoja>
        <View style={{ height: espacios.s }} />
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="chatbubbles-outline" texto="Pedir cambio de límites" onPress={() => navigation.navigate("SupportTicket")} />
          <OpcionHoja
            icono="alert-circle-outline"
            texto="¿Perdiste tu teléfono?"
            detalle="Qué hacer para proteger tu cuenta"
            onPress={() =>
              avisar({
                tipo: "aviso",
                titulo: "Protege tu cuenta",
                mensaje: "Cambia tu contraseña desde otro dispositivo y escríbenos a soporte para bloquear temporalmente tu cuenta.",
              })
            }
          />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", minHeight: 64, paddingHorizontal: espacios.m, paddingVertical: espacios.s },
  textos: { flex: 1, marginHorizontal: espacios.m },
  titulo: { fontSize: 15.5, fontWeight: "700", color: neutros.tinta },
  detalle: { fontSize: 13, color: neutros.gris, marginTop: 2, lineHeight: 18 },
  nota: { fontSize: 13, color: neutros.gris, marginTop: espacios.m, lineHeight: 18 },
});

export default PantallaSeguridad;
