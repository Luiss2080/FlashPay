import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";

import api from "../../services/api";
import { hapticFeedback } from "../../utils/haptics";
import { soles } from "../../utils/formato";
import { espacios } from "../../ui/tokens";
import {
  Aparece,
  EncabezadoApp,
  FilaDato,
  FilaInterruptor,
  Hoja,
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
  const [pausados, setPausados] = useState(false);

  useEffect(() => {
    (async () => {
      const hw = await LocalAuthentication.hasHardwareAsync();
      const registrada = hw && (await LocalAuthentication.isEnrolledAsync());
      setDisponible(registrada);
      setActiva((await AsyncStorage.getItem("biometricsEnabled")) === "true");
    })();
    api
      .get("/api/user/limits")
      .then((r) => {
        if (r.data.status !== "success") return;
        setLimites(r.data.limits);
        setPausados(!!r.data.pagos_pausados);
      })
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
    <Pantalla angosta encabezado={<EncabezadoApp titulo="Seguridad" subtitulo="Protege tu cuenta y tu dinero" onAtras={() => navigation.goBack()} />}>
      <Aparece>
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="key-outline" texto="Cambiar contraseña" detalle="Te recomendamos cambiarla cada cierto tiempo" onPress={() => navigation.navigate("ChangePassword")} />
          <FilaInterruptor
            icono="finger-print-outline"
            titulo="Ingresar con huella o rostro"
            detalle={
              disponible === false
                ? "Tu teléfono no tiene huella ni rostro registrados."
                : "Desbloquea FlashPay sin escribir tu contraseña mientras tu sesión siga abierta."
            }
            valor={activa}
            onCambiar={cambiarHuella}
            deshabilitado={!disponible}
            separador
          />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <TituloSeccion titulo="Límites diarios" />
        <Hoja>
          <FilaDato etiqueta="Envíos a otras cuentas" valor={limites ? soles(limites.daily_transfer) : "—"} separador />
          <FilaDato etiqueta="Servicios y recargas" valor={limites ? soles(limites.daily_service) : "—"} separador={false} />
          {pausados ? (
            <Text className="mt-3 text-[13px] font-bold text-ambar-oscuro">Tus pagos están pausados.</Text>
          ) : null}
        </Hoja>
        <View className="h-2" />
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="speedometer-outline" texto="Cambiar límites o pausar pagos" detalle="Se aplica al instante" onPress={() => navigation.navigate("Limites")} />
          <OpcionHoja
            icono="alert-circle-outline"
            texto="¿Perdiste tu teléfono?"
            detalle="Qué hacer para proteger tu cuenta"
            onPress={() =>
              avisar({
                tipo: "aviso",
                titulo: "Protege tu cuenta",
                mensaje: "Desde otro dispositivo ingresa a tu cuenta, pausa tus pagos en Límites y bloqueo y cambia tu contraseña.",
              })
            }
          />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

export default PantallaSeguridad;
