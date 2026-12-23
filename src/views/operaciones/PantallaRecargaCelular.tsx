import React, { useState } from "react";
import { Image, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";

import api from "../../services/api";
import { hapticFeedback } from "../../utils/haptics";
import { leerMonto, soles } from "../../utils/formato";
import { espacios, neutros } from "../../ui/tokens";
import { ilustraciones } from "../../ui/imagenes";
import {
  Aparece,
  BotonDegradado,
  Campo,
  Chips,
  EncabezadoApp,
  Hoja,
  Pantalla,
  useDialogos,
} from "../../components/ui";

const OPERADORES = ["Conecta", "Onda Móvil", "Pulso", "Señal Uno"].map((o) => ({ valor: o, texto: o }));
const MONTOS = ["5", "10", "20", "30", "50"];

const soloDigitos = (t: string) => t.replace(/\D/g, "").slice(0, 9);

/** Recarga de saldo a un celular. */
const PantallaRecargaCelular = () => {
  const navigation = useNavigation<any>();
  const { avisar, confirmar } = useDialogos();
  const [operador, setOperador] = useState("Conecta");
  const [telefono, setTelefono] = useState("");
  const [texto, setTexto] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const monto = leerMonto(texto);
  const errores = {
    telefono: telefono.length !== 9 ? "Escribe un celular de 9 dígitos" : undefined,
    monto: !texto ? "Elige o escribe un monto" : monto === null ? "Escribe un monto válido" : undefined,
  };

  const recargar = async () => {
    setIntentado(true);
    if (errores.telefono || errores.monto || monto === null) {
      hapticFeedback.warning();
      return;
    }
    const ok = await confirmar({
      titulo: `¿Recargar ${soles(monto)}?`,
      mensaje: `${operador} · ${telefono}`,
      icono: "phone-portrait-outline",
      textoAceptar: "Recargar",
    });
    if (!ok) return;
    setCargando(true);
    try {
      const r = await api.post("/api/topup", { telefono, operador, monto });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      navigation.replace("Comprobante", {
        amount: monto,
        type: "RECARGA",
        recipient: telefono,
        serviceName: operador,
        transactionId: r.data.id_transaccion ? `TX-${r.data.id_transaccion}` : undefined,
        date: new Date().toLocaleString("es-PE"),
        status: "EXITOSO",
      });
    } catch (e: any) {
      hapticFeedback.error();
      avisar({
        tipo: "error",
        titulo: "No se pudo recargar",
        mensaje: e?.response?.data?.message || e?.message || "Revisa tu conexión e inténtalo de nuevo.",
      });
    } finally {
      setCargando(false);
    }
  };

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp titulo="Recarga de celular" subtitulo="Saldo para tu línea o la de alguien más" onAtras={() => navigation.goBack()} />
      }
    >
      {/* Hoja con la ilustración y el operador, montada sobre la cabecera como en CrucePass. */}
      <Aparece>
        <Hoja relleno={espacios.l}>
          <View className="mb-3 flex-row items-center gap-3">
            <Image source={ilustraciones.recargaCelular} style={{ width: 84, height: 84 }} accessibilityIgnoresInvertColors />
            <View style={{ flex: 1 }}>
              <Text className="text-base font-extrabold text-tinta">Saldo al instante</Text>
              <Text className="mt-0.5 text-[13px] leading-[18px] text-gris">La recarga llega en segundos y se descuenta de tu billetera.</Text>
            </View>
          </View>
          <Text className="mb-2 text-[14px] font-bold text-tinta">Operador</Text>
          <Chips opciones={OPERADORES} valor={operador} onCambiar={setOperador} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl}>
          <Campo
            etiqueta="Número de celular"
            icono="call-outline"
            placeholder="987654321"
            keyboardType="phone-pad"
            value={telefono}
            onChangeText={(t) => setTelefono(soloDigitos(t))}
            error={intentado && errores.telefono}
          />
          <Campo
            etiqueta="Monto"
            icono="cash-outline"
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={texto}
            onChangeText={setTexto}
            error={intentado && errores.monto}
          />
          <Chips opciones={MONTOS.map((m) => ({ valor: m, texto: `S/ ${m}` }))} valor={MONTOS.includes(texto) ? texto : null} onCambiar={setTexto} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <BotonDegradado texto={monto ? `Recargar ${soles(monto)}` : "Recargar"} icono="flash-outline" onPress={recargar} cargando={cargando} />
      </Aparece>
    </Pantalla>
  );
};

export default PantallaRecargaCelular;
