import React, { useCallback, useEffect, useState } from "react";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import * as Clipboard from "expo-clipboard";

import api from "../../services/api";
import { hapticFeedback } from "../../utils/haptics";
import { errorMonto, leerMonto, soles } from "../../utils/formato";
import { DEPOSITO_MAXIMO, formatoCodigoPago, fotoParaEnviar } from "../../utils/recargas";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { tarjetaValida, vencimientoValido } from "../../utils/tarjeta";
import { espacios } from "../../ui/tokens";
import {
  Aparece,
  BotonDegradado,
  Campo,
  Chips,
  EncabezadoApp,
  Hoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from "../../components/ui";
import { CamposTarjeta } from "./componentes/CamposTarjeta";
import { CodigoPago, FotoVoucher, ListaRecargas, PanelAgente } from "./componentes/PartesDeposito";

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
            <CamposTarjeta
              tarjeta={tarjeta}
              vence={vence}
              cvv={cvv}
              onTarjeta={setTarjeta}
              onVence={setVence}
              onCvv={setCvv}
              errores={{ tarjeta: intentado && errores.tarjeta, vence: intentado && errores.vence, cvv: intentado && errores.cvv }}
            />
          </Hoja>
        </Aparece>
      ) : null}

      {metodo === "codigo" ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.xl}>
            <CodigoPago codigo={codigo} onCopiar={copiar} />
          </Hoja>
        </Aparece>
      ) : null}

      {metodo === "voucher" ? (
        <Aparece indice={2}>
          <FotoVoucher foto={foto} error={intentado && errores.foto} onElegir={elegirFoto} />
        </Aparece>
      ) : null}

      {metodo === "agente" ? (
        <Aparece indice={1}>
          <PanelAgente
            telefono={telefono}
            onCopiar={async () => {
              await Clipboard.setStringAsync(telefono);
              hapticFeedback.success();
              toast({ mensaje: "Número copiado", icono: "copy-outline" });
            }}
          />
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
          <ListaRecargas recargas={recargas} onCancelar={cancelar} />
        </Aparece>
      ) : null}
    </Pantalla>
  );
};

export default PantallaDeposito;
