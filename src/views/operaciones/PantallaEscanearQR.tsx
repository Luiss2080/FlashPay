import React, { useCallback, useState } from "react";
import { ActivityIndicator, Dimensions, StyleSheet, Text, View } from "react-native";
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
import {
  AccesoRapido,
  Aparece,
  Aviso,
  EncabezadoApp,
  Pantalla,
  Pulsa,
  useDialogos,
} from "../../components/ui";

const LADO = Math.min(Dimensions.get("window").width * 0.68, 300);

/** Escanear: lee QR de cobro de FlashPay o códigos de comercio y abre el envío. */
const PantallaEscanearQR = () => {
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
      <View style={estilos.centro}>
        <ActivityIndicator color={colors.primary} />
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
          <View style={estilos.alternativas}>
            <AccesoRapido icono="paper-plane-outline" titulo="Enviar por número" onPress={() => navigation.navigate("Transfer")} />
            <AccesoRapido icono="qr-code-outline" titulo="Mi QR de cobro" onPress={() => navigation.navigate("ReceiveMoney")} />
          </View>
        </Aparece>
      </Pantalla>
    );
  }

  return (
    <View style={estilos.raiz}>
      {activa ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={linterna}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={procesando ? undefined : leido}
        />
      ) : null}
      <View style={[estilos.capa, { paddingTop: top + espacios.l }]} pointerEvents="box-none">
        <Text style={estilos.titulo} accessibilityRole="header">
          Escanear QR
        </Text>
        <Text style={estilos.subtitulo}>Apunta al código de cobro de FlashPay</Text>
        <View style={estilos.marco} accessibilityLabel="Zona de lectura del código">
          <View style={[estilos.esquina, estilos.arribaIzq]} />
          <View style={[estilos.esquina, estilos.arribaDer]} />
          <View style={[estilos.esquina, estilos.abajoIzq]} />
          <View style={[estilos.esquina, estilos.abajoDer]} />
          {procesando ? <ActivityIndicator size="large" color="#FFFFFF" /> : null}
        </View>
        <View style={estilos.acciones}>
          <Pulsa
            accessibilityLabel={linterna ? "Apagar linterna" : "Encender linterna"}
            onPress={() => setLinterna((v) => !v)}
            style={estilos.botonRedondo}
          >
            <Ionicons name={linterna ? "flashlight" : "flashlight-outline"} size={24} color={colors.onSecondary} />
          </Pulsa>
          <Pulsa
            accessibilityLabel="Mostrar mi QR de cobro"
            onPress={() => navigation.navigate("ReceiveMoney")}
            style={estilos.botonTexto}
          >
            <Ionicons name="qr-code-outline" size={20} color={neutros.tinta} />
            <Text style={estilos.textoBoton}>Mi QR</Text>
          </Pulsa>
        </View>
      </View>
    </View>
  );
};

const ESQUINA = 34;
const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: "#000" },
  centro: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: neutros.fondoClaro },
  alternativas: { flexDirection: "row", gap: espacios.m },
  capa: { ...StyleSheet.absoluteFillObject, alignItems: "center", backgroundColor: "rgba(46,16,101,0.35)" },
  titulo: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
  subtitulo: { color: "rgba(255,255,255,0.88)", fontSize: 14.5, marginTop: 4 },
  marco: { width: LADO, height: LADO, marginTop: 48, alignItems: "center", justifyContent: "center" },
  esquina: { position: "absolute", width: ESQUINA, height: ESQUINA, borderColor: colors.secondary },
  arribaIzq: { top: 0, left: 0, borderTopWidth: 5, borderLeftWidth: 5, borderTopLeftRadius: 18 },
  arribaDer: { top: 0, right: 0, borderTopWidth: 5, borderRightWidth: 5, borderTopRightRadius: 18 },
  abajoIzq: { bottom: 0, left: 0, borderBottomWidth: 5, borderLeftWidth: 5, borderBottomLeftRadius: 18 },
  abajoDer: { bottom: 0, right: 0, borderBottomWidth: 5, borderRightWidth: 5, borderBottomRightRadius: 18 },
  acciones: { flexDirection: "row", alignItems: "center", gap: espacios.l, marginTop: 40 },
  botonRedondo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  botonTexto: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 56,
    paddingHorizontal: 22,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
  },
  textoBoton: { fontSize: 15, fontWeight: "700", color: neutros.tinta },
});

export default PantallaEscanearQR;
