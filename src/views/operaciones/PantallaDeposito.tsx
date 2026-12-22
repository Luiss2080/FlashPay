import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Clipboard from "expo-clipboard";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { leerMonto, soles } from "../../utils/formato";
import { formatoTarjeta, formatoVencimiento, tarjetaValida, vencimientoValido } from "../../utils/tarjeta";
import { espacios, neutros, radios } from "../../ui/tokens";
import {
  Aparece,
  BotonDegradado,
  Campo,
  Chips,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Pulsa,
  useDialogos,
} from "../../components/ui";

type Metodo = "tarjeta" | "codigo" | "agente" | "voucher";

const METODOS: { valor: Metodo; texto: string }[] = [
  { valor: "tarjeta", texto: "Tarjeta" },
  { valor: "codigo", texto: "Código de pago" },
  { valor: "voucher", texto: "Voucher" },
  { valor: "agente", texto: "Agente" },
];

const MONTOS = ["20", "50", "100", "200"];

/** Agregar saldo a la billetera por tarjeta, código de pago, voucher o agente. */
const PantallaDeposito = () => {
  const navigation = useNavigation<any>();
  const { avisar } = useDialogos();
  const [metodo, setMetodo] = useState<Metodo>("tarjeta");
  const [texto, setTexto] = useState("");
  const [tarjeta, setTarjeta] = useState("");
  const [vence, setVence] = useState("");
  const [cvv, setCvv] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [codigo, setCodigo] = useState<string | null>(null);
  const [intentado, setIntentado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const monto = leerMonto(texto);
  const errores = {
    monto: !texto ? "Escribe el monto" : monto === null ? "Escribe un monto válido" : undefined,
    tarjeta: metodo === "tarjeta" && !tarjetaValida(tarjeta) ? "Revisa el número de la tarjeta" : undefined,
    vence: metodo === "tarjeta" && !vencimientoValido(vence) ? "Usa MM/AA y una fecha que no haya pasado" : undefined,
    cvv: metodo === "tarjeta" && !/^\d{3,4}$/.test(cvv) ? "3 o 4 dígitos" : undefined,
    foto: metodo === "voucher" && !foto ? "Adjunta la foto del voucher" : undefined,
  };
  const hayErrores = Object.values(errores).some(Boolean);

  const elegirFoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, quality: 0.5 });
    if (!r.canceled) setFoto(r.assets[0].uri);
  };

  const cambiarMetodo = (m: Metodo) => {
    hapticFeedback.selection();
    setMetodo(m);
    setIntentado(false);
    setCodigo(null);
  };

  const continuar = async () => {
    setIntentado(true);
    if (hayErrores || monto === null) {
      hapticFeedback.warning();
      return;
    }
    if (metodo === "codigo") {
      // Código de 8 dígitos para pagar en efectivo; el saldo llega cuando se paga.
      setCodigo(String(Math.floor(10000000 + Math.random() * 90000000)));
      hapticFeedback.success();
      return;
    }
    if (metodo === "voucher") {
      navigation.replace("Comprobante", {
        amount: monto,
        type: "DEPOSITO",
        recipient: "Mi billetera",
        detail: "Voucher en revisión",
        status: "PENDIENTE",
        date: new Date().toLocaleString("es-PE"),
      });
      return;
    }
    setCargando(true);
    try {
      // Solo viaja el método; los datos de la tarjeta no salen del teléfono.
      const r = await api.post("/api/deposit", { metodo: "tarjeta", monto });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      navigation.replace("Comprobante", {
        amount: monto,
        type: "DEPOSITO",
        recipient: "Mi billetera",
        detail: `Tarjeta terminada en ${tarjeta.replace(/\D/g, "").slice(-4)}`,
        transactionId: r.data.id_transaccion ? `TX-${r.data.id_transaccion}` : undefined,
        status: "EXITOSO",
        date: new Date().toLocaleString("es-PE"),
      });
    } catch (e: any) {
      hapticFeedback.error();
      avisar({
        tipo: "error",
        titulo: "No se pudo agregar el saldo",
        mensaje: e?.response?.data?.message || e?.message || "Revisa tu conexión e inténtalo de nuevo.",
      });
    } finally {
      setCargando(false);
    }
  };

  const copiar = async () => {
    if (!codigo) return;
    await Clipboard.setStringAsync(codigo);
    hapticFeedback.success();
    avisar({ tipo: "exito", titulo: "Código copiado", mensaje: "Ya puedes pegarlo donde lo necesites." });
  };

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Agregar saldo" subtitulo="Elige cómo quieres recargar tu billetera" onAtras={() => navigation.goBack()} />}
    >
      {/* La primera hoja se monta sobre la cabecera, como en CrucePass. */}
      <Aparece>
        <Hoja relleno={espacios.l}>
          <Text style={estilos.etiquetaMetodo}>¿Cómo quieres recargar?</Text>
          <Chips opciones={METODOS} valor={metodo} onCambiar={cambiarMetodo} />
        </Hoja>
      </Aparece>

      {metodo !== "agente" ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.xl}>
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
      ) : null}

      {metodo === "tarjeta" ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.xl}>
            <Campo
              etiqueta="Número de tarjeta"
              icono="card-outline"
              placeholder="0000 0000 0000 0000"
              keyboardType="number-pad"
              autoComplete="cc-number"
              value={tarjeta}
              onChangeText={(t) => setTarjeta(formatoTarjeta(t))}
              error={intentado && errores.tarjeta}
            />
            <View style={estilos.fila}>
              <View style={{ flex: 1 }}>
                <Campo
                  etiqueta="Vence"
                  icono="calendar-outline"
                  placeholder="MM/AA"
                  keyboardType="number-pad"
                  autoComplete="cc-exp"
                  value={vence}
                  onChangeText={(t) => setVence(formatoVencimiento(t))}
                  error={intentado && errores.vence}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Campo
                  etiqueta="CVV"
                  icono="lock-closed-outline"
                  placeholder="123"
                  keyboardType="number-pad"
                  autoComplete="cc-csc"
                  secreto
                  maxLength={4}
                  value={cvv}
                  onChangeText={(t) => setCvv(t.replace(/\D/g, ""))}
                  error={intentado && errores.cvv}
                />
              </View>
            </View>
            <View style={estilos.nota}>
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.success} />
              <Text style={estilos.textoNota}>Los datos de tu tarjeta no se guardan en FlashPay.</Text>
            </View>
          </Hoja>
        </Aparece>
      ) : null}

      {metodo === "codigo" ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.xl}>
            {codigo ? (
              <View style={estilos.centro}>
                <Text style={estilos.etiqueta}>Tu código de pago</Text>
                <Text style={estilos.codigo} selectable accessibilityLabel={`Código ${codigo.split("").join(" ")}`}>
                  {codigo}
                </Text>
                <Text style={estilos.textoNota}>
                  Págalo en efectivo en un agente o banco afiliado. Tu saldo de {monto ? soles(monto) : ""} llega al
                  confirmarse el pago.
                </Text>
                <Pulsa accessibilityLabel="Copiar código" onPress={copiar} style={estilos.copiar}>
                  <Ionicons name="copy-outline" size={18} color={colors.primary} />
                  <Text style={estilos.textoCopiar}>Copiar código</Text>
                </Pulsa>
              </View>
            ) : (
              <Text style={estilos.textoNota}>
                Genera un código para depositar en efectivo en cualquier agente o banco afiliado.
              </Text>
            )}
          </Hoja>
        </Aparece>
      ) : null}

      {metodo === "voucher" ? (
        <Aparece indice={2}>
          <Pulsa accessibilityLabel={foto ? "Cambiar foto del voucher" : "Adjuntar foto del voucher"} onPress={elegirFoto} style={estilos.subir}>
            {foto ? (
              <Image source={{ uri: foto }} style={estilos.foto} accessibilityIgnoresInvertColors />
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={36} color={colors.primary} />
                <Text style={estilos.textoSubir}>Toca para adjuntar la foto del voucher</Text>
              </>
            )}
          </Pulsa>
          {intentado && errores.foto ? <Text style={estilos.error}>{errores.foto}</Text> : null}
        </Aparece>
      ) : null}

      {metodo === "agente" ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.s}>
            <View style={estilos.mapa} accessibilityLabel="Vista previa de agentes cercanos">
              <Ionicons name="map-outline" size={48} color={colors.primary} />
              <Text style={estilos.textoNota}>Agentes FlashPay cerca de ti</Text>
            </View>
            <OpcionHoja
              icono="storefront-outline"
              texto="Dale tu número al agente"
              detalle="Te cobra en efectivo y el saldo llega al momento"
              onPress={() => avisar({ titulo: "Depósito en agente", mensaje: "Dile al agente tu número de celular y el monto. Recibirás una notificación al acreditarse." })}
            />
          </Hoja>
        </Aparece>
      ) : (
        <Aparece indice={3}>
          <BotonDegradado
            texto={metodo === "codigo" ? (codigo ? "Generar otro código" : "Generar código") : metodo === "voucher" ? "Enviar voucher" : monto ? `Agregar ${soles(monto)}` : "Agregar saldo"}
            icono={metodo === "codigo" ? "barcode-outline" : "add-circle-outline"}
            onPress={continuar}
            cargando={cargando}
          />
        </Aparece>
      )}
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  etiquetaMetodo: { fontSize: 14, fontWeight: "700", color: neutros.tinta, marginBottom: espacios.m },
  fila: { flexDirection: "row", gap: espacios.m },
  nota: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  textoNota: { fontSize: 13.5, color: neutros.gris, textAlign: "center", lineHeight: 19 },
  centro: { alignItems: "center", gap: espacios.s },
  etiqueta: { fontSize: 13, color: neutros.gris },
  codigo: { fontSize: 34, fontWeight: "800", letterSpacing: 4, color: neutros.tinta },
  copiar: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, paddingHorizontal: 18, borderRadius: 999, backgroundColor: "#EDE9FE", marginTop: espacios.s },
  textoCopiar: { color: colors.primary, fontWeight: "700" },
  subir: {
    minHeight: 180,
    borderRadius: radios.tarjeta,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#C4B5FD",
    backgroundColor: neutros.blanco,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    gap: espacios.s,
  },
  textoSubir: { fontSize: 14, color: neutros.gris, fontWeight: "600" },
  foto: { width: "100%", height: 220 },
  error: { color: colors.error, fontSize: 12, marginTop: 6, marginLeft: 12, fontWeight: "600" },
  mapa: { height: 160, borderRadius: radios.boton, backgroundColor: "#EDE9FE", alignItems: "center", justifyContent: "center", gap: 6, margin: espacios.s },
});

export default PantallaDeposito;
