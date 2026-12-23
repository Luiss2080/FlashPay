import React, { useCallback, useEffect, useState } from "react";
import { Image, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Clipboard from "expo-clipboard";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { errorMonto, fechaHora, leerMonto, soles } from "../../utils/formato";
import { DEPOSITO_MAXIMO, estadoRecarga, formatoCodigoPago, fotoParaEnviar } from "../../utils/recargas";
import AsyncStorage from "@react-native-async-storage/async-storage";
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
  TituloSeccion,
  useDialogos,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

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
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { avisar, confirmar, toast } = useDialogos();
  const [metodo, setMetodo] = useState<Metodo>("tarjeta");
  const [texto, setTexto] = useState("");
  const [tarjeta, setTarjeta] = useState("");
  const [vence, setVence] = useState("");
  const [cvv, setCvv] = useState("");
  const [foto, setFoto] = useState<{ uri: string; enviar: string | null } | null>(null);
  const [codigo, setCodigo] = useState<{ codigo: string; monto: number; vence?: string } | null>(null);
  const [recargas, setRecargas] = useState<any[]>([]);
  const [telefono, setTelefono] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const monto = leerMonto(texto);
  const errores = {
    monto: errorMonto(texto, DEPOSITO_MAXIMO),
    tarjeta: metodo === "tarjeta" && !tarjetaValida(tarjeta) ? "Revisa el número de la tarjeta" : undefined,
    vence: metodo === "tarjeta" && !vencimientoValido(vence) ? "Usa MM/AA y una fecha que no haya pasado" : undefined,
    cvv: metodo === "tarjeta" && !/^\d{3,4}$/.test(cvv) ? "3 o 4 dígitos" : undefined,
    foto: metodo === "voucher" && !foto ? "Adjunta la foto del voucher" : metodo === "voucher" && foto && !foto.enviar ? "No pudimos leer esa foto; elige otra" : undefined,
  };
  const hayErrores = Object.values(errores).some(Boolean);

  /** Recargas en espera y últimas resueltas (las guarda el servidor). */
  const cargarRecargas = useCallback(async () => {
    try {
      const r = await api.get("/api/deposit/pending");
      setRecargas(r.data.recargas || []);
    } catch {
      // La lista es informativa: si falla, la pantalla sigue sirviendo.
    }
  }, []);

  useEffect(() => {
    cargarRecargas();
    // El número sale de la cuenta (el servidor), no de lo que haya guardado el teléfono.
    api
      .get("/api/home-data")
      .then((r) => setTelefono(String(r.data?.data?.user?.telefono || "")))
      .catch(() =>
        AsyncStorage.getItem("userData")
          .then((t) => setTelefono(String(JSON.parse(t || "{}").telefono || "")))
          .catch(() => undefined),
      );
  }, [cargarRecargas]);

  const elegirFoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, quality: 0.4, base64: true });
    if (!r.canceled) setFoto({ uri: r.assets[0].uri, enviar: fotoParaEnviar(r.assets[0]) });
  };

  const cancelar = async (rec: any) => {
    const ok = await confirmar({
      titulo: "¿Cancelar esta recarga?",
      mensaje: `${rec.metodo === "codigo" ? `Código ${formatoCodigoPago(rec.codigo)}` : "Voucher"} por ${soles(rec.monto)}. Si ya pagaste, no la canceles.`,
      icono: "close-circle-outline",
      tipo: "aviso",
      textoAceptar: "Cancelar recarga",
      textoCancelar: "Volver",
    });
    if (!ok) return;
    try {
      await api.delete(`/api/deposit/pending/${rec.id_recarga}`);
      hapticFeedback.success();
      toast({ mensaje: "Recarga cancelada", icono: "checkmark-circle" });
      if (codigo?.codigo === rec.codigo) setCodigo(null);
      cargarRecargas();
    } catch (e: any) {
      avisar({ tipo: "error", titulo: "No se pudo cancelar", mensaje: e?.response?.data?.message || "Revisa tu conexión e inténtalo de nuevo." });
    }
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
    setCargando(true);
    try {
      if (metodo === "codigo" || metodo === "voucher") {
        // El servidor genera el código (o guarda el voucher); el saldo llega al confirmarse el pago.
        const r = await api.post("/api/deposit/pending", { metodo, monto, foto: metodo === "voucher" ? foto?.enviar : undefined });
        hapticFeedback.success();
        const rec = r.data.recarga;
        cargarRecargas();
        if (metodo === "codigo") {
          setCodigo({ codigo: rec.codigo, monto, vence: rec.vence });
          return;
        }
        navigation.replace("Comprobante", {
          amount: monto,
          type: "DEPOSITO",
          recipient: "Mi billetera",
          detail: "Voucher en revisión",
          transactionId: rec?.id_recarga ? `RP-${rec.id_recarga}` : undefined,
          status: "PENDIENTE",
          date: new Date().toLocaleString("es-PE"),
        });
        return;
      }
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
    await Clipboard.setStringAsync(codigo.codigo);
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
          <Text className="mb-3 text-[14px] font-bold text-tinta">¿Cómo quieres recargar?</Text>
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
            <View className="flex-row gap-3">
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
            <View className="mt-0.5 flex-row items-center gap-1.5">
              <Ionicons name="shield-checkmark-outline" size={16} color={paleta.exito} />
              <Text className="text-center text-[13.5px] leading-[19px] text-gris">Los datos de tu tarjeta no se guardan en FlashPay.</Text>
            </View>
          </Hoja>
        </Aparece>
      ) : null}

      {metodo === "codigo" ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.xl}>
            {codigo ? (
              <View className="items-center gap-2">
                <Text className="text-[13px] text-gris">Tu código de pago</Text>
                <Text className="text-[34px] font-extrabold tracking-[4px] text-tinta" selectable accessibilityLabel={`Código ${codigo.codigo.split("").join(" ")}`}>
                  {formatoCodigoPago(codigo.codigo)}
                </Text>
                <Text className="text-center text-[13.5px] leading-[19px] text-gris">
                  Págalo en efectivo en un agente o banco afiliado. Tu saldo de {soles(codigo.monto)} llega al confirmarse el pago.
                  {codigo.vence ? ` Vale hasta el ${fechaHora(codigo.vence)}` : ""}
                </Text>
                <Pulsa accessibilityLabel="Copiar código" onPress={copiar} className="mt-2 min-h-[44px] flex-row items-center gap-1.5 rounded-full bg-marca-suave px-[18px]">
                  <Ionicons name="copy-outline" size={18} color={paleta.marca} />
                  <Text className="font-bold text-marca">Copiar código</Text>
                </Pulsa>
              </View>
            ) : (
              <Text className="text-center text-[13.5px] leading-[19px] text-gris">
                Genera un código para depositar en efectivo en cualquier agente o banco afiliado.
              </Text>
            )}
          </Hoja>
        </Aparece>
      ) : null}

      {metodo === "voucher" ? (
        <Aparece indice={2}>
          <Pulsa accessibilityLabel={foto ? "Cambiar foto del voucher" : "Adjuntar foto del voucher"} onPress={elegirFoto} className="min-h-[180px] items-center justify-center gap-2 overflow-hidden rounded-tarjeta border-2 border-dashed border-marca-borde bg-superficie">
            {foto ? (
              <Image source={{ uri: foto.uri }} style={{ width: "100%", height: 220 }} accessibilityIgnoresInvertColors />
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={36} color={paleta.marca} />
                <Text className="text-[14px] font-semibold text-gris">Toca para adjuntar la foto del voucher</Text>
              </>
            )}
          </Pulsa>
          {intentado && errores.foto ? <Text className="ml-3 mt-1.5 text-[12px] font-semibold text-peligro">{errores.foto}</Text> : null}
        </Aparece>
      ) : null}

      {metodo === "agente" ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.s}>
            <View className="items-center gap-1.5 px-3 pb-2 pt-3">
              <Text className="text-[13px] text-gris">Dale este número al agente</Text>
              <Text className="text-[30px] font-extrabold tracking-[2px] text-tinta" selectable accessibilityLabel={`Tu número ${telefono.split("").join(" ")}`}>
                {telefono ? telefono.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3") : "—"}
              </Text>
              {telefono ? (
                <Pulsa
                  accessibilityLabel="Copiar mi número"
                  onPress={async () => {
                    await Clipboard.setStringAsync(telefono);
                    hapticFeedback.success();
                    toast({ mensaje: "Número copiado", icono: "copy-outline" });
                  }}
                  className="mt-1 min-h-[44px] flex-row items-center gap-1.5 rounded-full bg-marca-suave px-[18px]"
                >
                  <Ionicons name="copy-outline" size={18} color={paleta.marca} />
                  <Text className="font-bold text-marca">Copiar número</Text>
                </Pulsa>
              ) : null}
            </View>
            {[
              { icono: "storefront-outline" as const, texto: "Ve a un agente o bodega afiliada", detalle: "Busca el letrero de FlashPay en la puerta." },
              { icono: "cash-outline" as const, texto: "Dile tu número y el monto", detalle: `De S/ 1 a ${soles(DEPOSITO_MAXIMO)} por vez, en efectivo.` },
              { icono: "notifications-outline" as const, texto: "Recibe el aviso", detalle: "El saldo llega al momento y te avisamos en Notificaciones." },
            ].map((paso, i) => (
              <View key={paso.texto} className={`flex-row items-center gap-3 px-3 py-3 ${i > 0 ? "border-t border-linea" : ""}`}>
                <View className="h-9 w-9 items-center justify-center rounded-full bg-marca-suave">
                  <Ionicons name={paso.icono} size={18} color={paleta.marca} />
                </View>
                <View className="flex-1">
                  <Text className="text-[14.5px] font-bold text-tinta">{paso.texto}</Text>
                  <Text className="text-[13px] leading-[18px] text-gris">{paso.detalle}</Text>
                </View>
              </View>
            ))}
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
      {recargas.length && metodo !== "tarjeta" ? (
        <Aparece indice={4}>
          <TituloSeccion titulo="Tus recargas" />
          <Hoja relleno={espacios.s}>
            {recargas.slice(0, 6).map((rec, i) => {
              const e = estadoRecarga(rec.estado);
              const [fondoEstado, textoEstado] = e.clase.split(" ");
              return (
                <View key={rec.id_recarga} className={`flex-row items-center gap-3 px-2 py-3 ${i > 0 ? "border-t border-linea" : ""}`}>
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-marca-suave">
                    <Ionicons name={rec.metodo === "codigo" ? "barcode-outline" : "image-outline"} size={20} color={paleta.marca} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[14.5px] font-bold text-tinta" numberOfLines={1}>
                      {rec.metodo === "codigo" ? `Código ${formatoCodigoPago(rec.codigo)}` : "Voucher"}
                    </Text>
                    <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                      {soles(rec.monto)} · {fechaHora(rec.fecha)}
                    </Text>
                  </View>
                  <View className={`rounded-pildora px-2.5 py-1 ${fondoEstado}`}>
                    <Text className={`text-[12px] font-bold ${textoEstado}`}>{e.texto}</Text>
                  </View>
                  {rec.estado === "pendiente" ? (
                    <Pulsa accessibilityLabel={`Cancelar recarga de ${soles(rec.monto)}`} onPress={() => cancelar(rec)} className="h-11 w-11 items-center justify-center">
                      <Ionicons name="close" size={20} color={paleta.gris} />
                    </Pulsa>
                  ) : null}
                </View>
              );
            })}
          </Hoja>
        </Aparece>
      ) : null}
    </Pantalla>
  );
};

export default PantallaDeposito;
