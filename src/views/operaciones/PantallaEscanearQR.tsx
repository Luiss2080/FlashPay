import React, { useCallback, useState } from "react";
import { ActivityIndicator, Dimensions, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { soles } from "../../utils/formato";
import { leerQRCobro } from "../../utils/qr";
import { espacios, neutros } from "../../ui/tokens";
import { ilustraciones } from "../../ui/imagenes";
import {
  AccesoRapido,
  Aparece,
  Aviso,
  EncabezadoApp,
  Pantalla,
  Pulsa,
  useDialogos,
  ImagenFondo,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

const LADO = Math.min(Dimensions.get("window").width * 0.68, 300);

/** Escanear: lee QR de cobro de FlashPay o códigos de comercio y abre el envío. */
const PantallaEscanearQR = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { top } = useSafeAreaInsets();
  const { confirmar, avisar } = useDialogos();
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [activa, setActiva] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [linterna, setLinterna] = useState(false);

  // La cámara solo está encendida mientras la pestaña está a la vista.
  useFocusEffect(
    useCallback(() => {
      setActiva(true);
      return () => {
        setActiva(false);
        setLinterna(false);
      };
    }, []),
  );

  const enviarA = async (nombre: string, telefono: string | undefined, monto: number) => {
    if (!telefono) {
      await avisar({ tipo: "error", titulo: "QR incompleto", mensaje: "Este código no tiene un número para enviar dinero." });
      return;
    }
    const ok = await confirmar({
      titulo: `¿Enviar a ${nombre}?`,
      mensaje: monto > 0 ? `Te está cobrando ${soles(monto)}.` : "Elige el monto en el siguiente paso.",
      icono: "paper-plane-outline",
      textoAceptar: "Continuar",
    });
    if (ok) navigation.navigate("Transfer", { phone: telefono, amount: monto > 0 ? monto.toFixed(2) : undefined });
  };

  const leido = async ({ data }: { data: string }) => {
    if (procesando) return;
    setProcesando(true);
    hapticFeedback.medium();
    try {
      const cobro = leerQRCobro(data);
      if (cobro) {
        await enviarA(cobro.name || "este usuario", cobro.phone, cobro.amount);
        return;
      }
      const respuesta = await api.get("/api/resolve-qr", { params: { code: data } });
      if (respuesta.data.status === "success") {
        const u = respuesta.data.data;
        await enviarA(u.nombre, u.telefono, 0);
      } else {
        await avisar({ tipo: "error", titulo: "Código no reconocido", mensaje: "Este QR no es de FlashPay." });
      }
    } catch (e: any) {
      hapticFeedback.error();
      await avisar(
        e?.response?.status === 404
          ? { tipo: "error", titulo: "Código no reconocido", mensaje: "Este QR no es de FlashPay." }
          : { tipo: "error", titulo: "Sin conexión", mensaje: "No pudimos revisar el código. Inténtalo de nuevo." },
      );
    } finally {
      setProcesando(false);
    }
  };

  // Permiso todavía desconocido.
  if (!permiso) {
    return (
      <View className="flex-1 items-center justify-center bg-fondo">
        <ActivityIndicator color={paleta.marca} />
      </View>
    );
  }

  if (!permiso.granted) {
    return (
      <Pantalla conBarraInferior encabezado={<EncabezadoApp titulo="Escanear" subtitulo="Paga con un código QR" />}>
        <Aparece>
          <Aviso
            icono="camera-outline"
            mensaje={
              permiso.canAskAgain
                ? "Necesitamos la cámara para leer códigos QR."
                : "La cámara está bloqueada. Actívala en los ajustes del teléfono."
            }
            accion={permiso.canAskAgain ? "Permitir cámara" : undefined}
            onAccion={permiso.canAskAgain ? pedirPermiso : undefined}
          />
        </Aparece>
        <Aparece indice={1}>
          <View className="flex-row gap-3">
            <AccesoRapido icono="paper-plane-outline" titulo="Enviar por número" onPress={() => navigation.navigate("Transfer")} />
            <AccesoRapido icono="qr-code-outline" titulo="Mi QR de cobro" onPress={() => navigation.navigate("ReceiveMoney")} />
          </View>
        </Aparece>
      </Pantalla>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {activa ? (
        <CameraView
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
          facing="back"
          enableTorch={linterna}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={procesando ? undefined : leido}
        />
      ) : null}
      <View className="absolute inset-0 items-center bg-[rgba(46,16,101,0.35)]" style={{ paddingTop: top + espacios.l }} pointerEvents="box-none">
        <Text className="text-[22px] font-extrabold text-white" accessibilityRole="header">
          Escanear QR
        </Text>
        <Text className="mt-1 text-[14.5px] text-white/[0.88]">Apunta al código de cobro de FlashPay</Text>
        <View className="mt-12 items-center justify-center" style={{ width: LADO, height: LADO }} accessibilityLabel="Zona de lectura del código">
          {/* Marco de marca (PNG transparente con esquinas en degradado y rayo). */}
          <ImagenFondo source={ilustraciones.marcoQr} resizeMode="contain" />
          {procesando ? <ActivityIndicator size="large" color="#FFFFFF" /> : null}
        </View>
        <View className="mt-10 flex-row items-center gap-4">
          <Pulsa
            accessibilityLabel={linterna ? "Apagar linterna" : "Encender linterna"}
            onPress={() => setLinterna((v) => !v)}
            className="h-14 w-14 items-center justify-center rounded-full bg-ambar"
          >
            <Ionicons name={linterna ? "flashlight" : "flashlight-outline"} size={24} color={colors.onSecondary} />
          </Pulsa>
          <Pulsa
            accessibilityLabel="Mostrar mi QR de cobro"
            onPress={() => navigation.navigate("ReceiveMoney")}
            className="h-14 flex-row items-center gap-2 rounded-full bg-[#FFFFFF] px-[22px]"
          >
            <Ionicons name="qr-code-outline" size={20} color={neutros.tinta} />
            <Text className="text-[15px] font-bold text-[#0E1B2C]">Mi QR</Text>
          </Pulsa>
        </View>
      </View>
    </View>
  );
};

export default PantallaEscanearQR;
