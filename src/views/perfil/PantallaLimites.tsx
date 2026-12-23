import React, { useCallback, useState } from "react";
import { TextInput, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { leerMonto, soles } from "../../utils/formato";
import { Preferencias, guardarPreferencias, leerPreferencias } from "../../services/preferencias";
import { espacios } from "../../ui/tokens";
import { useDiseno } from "../../ui/responsive";
import { Skeleton } from "../../components/common/Skeleton";
import {
  Aparece,
  Aviso,
  BotonDegradado,
  Chips,
  EncabezadoApp,
  FilaInterruptor,
  Hoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from "../../components/ui";
import { useTema } from "../../ui/tema";
import { escalar } from "../../ui/escalaTexto";

const MINIMO = 50;
const MAXIMO = 5000;
const SUGERIDOS = ["200", "500", "1000", "2000"] as const;

type Campo = "limite_envio_diario" | "limite_servicios_diario";

/** Límites diarios reales (el backend los hace cumplir) y pausa de pagos, como bloquear la tarjeta. */
const PantallaLimites = () => {
  const { paleta, escala } = useTema();
  const navigation = useNavigation<any>();
  const { tablet } = useDiseno();
  const { confirmar, toast } = useDialogos();
  const [pref, setPref] = useState<Preferencias | null>(null);
  const [borrador, setBorrador] = useState<Record<Campo, string>>({ limite_envio_diario: "", limite_servicios_diario: "" });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      leerPreferencias().then((p) => {
        setPref(p);
        if (p)
          setBorrador({
            limite_envio_diario: String(Math.round(p.limite_envio_diario)),
            limite_servicios_diario: String(Math.round(p.limite_servicios_diario)),
          });
        setCargando(false);
      });
    }, []),
  );

  const error = (campo: Campo) => {
    const n = leerMonto(borrador[campo]);
    if (n === null) return "Escribe un monto";
    if (n < MINIMO || n > MAXIMO) return `Entre ${soles(MINIMO)} y ${soles(MAXIMO)}`;
    return null;
  };
  const cambiado =
    !!pref &&
    (leerMonto(borrador.limite_envio_diario) !== pref.limite_envio_diario ||
      leerMonto(borrador.limite_servicios_diario) !== pref.limite_servicios_diario);
  const valido = !error("limite_envio_diario") && !error("limite_servicios_diario");

  const guardar = async () => {
    if (!valido) return;
    setGuardando(true);
    try {
      const p = await guardarPreferencias({
        limite_envio_diario: leerMonto(borrador.limite_envio_diario)!,
        limite_servicios_diario: leerMonto(borrador.limite_servicios_diario)!,
      });
      setPref(p);
      hapticFeedback.success();
      toast({ mensaje: "Límites actualizados", icono: "speedometer" });
    } catch (e: any) {
      toast({ mensaje: e.message, icono: "alert-circle-outline" });
    } finally {
      setGuardando(false);
    }
  };

  const pausar = async (v: boolean) => {
    if (!pref) return;
    const ok = await confirmar(
      v
        ? {
            titulo: "¿Pausar tus pagos?",
            mensaje: "Nadie podrá enviar dinero, pagar servicios ni recargar con tu cuenta hasta que los reactives. Sí podrás seguir recibiendo dinero.",
            icono: "pause-circle-outline",
            textoAceptar: "Pausar pagos",
          }
        : {
            titulo: "¿Reactivar tus pagos?",
            mensaje: "Podrás volver a enviar y pagar con tu cuenta.",
            icono: "play-circle-outline",
            textoAceptar: "Reactivar",
          },
    );
    if (!ok) return;
    try {
      setPref(await guardarPreferencias({ pagos_pausados: v }));
      hapticFeedback.success();
      toast({ mensaje: v ? "Pagos pausados" : "Pagos reactivados", icono: v ? "pause-circle" : "play-circle" });
    } catch (e: any) {
      toast({ mensaje: e.message, icono: "alert-circle-outline" });
    }
  };

  const bloque = (campo: Campo, titulo: string, detalle: string, icono: keyof typeof Ionicons.glyphMap) => {
    const e = error(campo);
    return (
      <Hoja className="flex-1">
        <View className="flex-row items-center">
          <View className="h-10 w-10 items-center justify-center rounded-icono bg-marca-suave">
            <Ionicons name={icono} size={20} color={colors.accent} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-[15.5px] font-bold text-tinta">{titulo}</Text>
            <Text className="text-[13px] text-gris">{detalle}</Text>
          </View>
        </View>
        <View className={`mt-4 h-14 flex-row items-center rounded-campo border-[1.5px] px-4 ${e ? "border-peligro" : "border-linea"}`}>
          <Text className="mr-2 text-[18px] font-bold text-gris">S/</Text>
          <TextInput
            value={borrador[campo]}
            onChangeText={(t) => setBorrador((b) => ({ ...b, [campo]: t.replace(/[^\d.,]/g, "") }))}
            keyboardType="decimal-pad"
            accessibilityLabel={`${titulo}, monto por día`}
            placeholder="500"
            className="min-w-0 flex-1 text-[22px] font-extrabold text-tinta"
            style={{ width: 0, ...(escala !== 1 ? { fontSize: escalar(22, escala) } : null) }}
          />
          <Text className="text-[13px] text-gris">por día</Text>
        </View>
        {e ? <Text className="mt-1.5 text-[12.5px] text-peligro">{e}</Text> : null}
        <View className="mt-3">
          <Chips
            opciones={SUGERIDOS.map((v) => ({ valor: v, texto: soles(Number(v)).replace(".00", "") }))}
            valor={(SUGERIDOS as readonly string[]).includes(borrador[campo]) ? (borrador[campo] as (typeof SUGERIDOS)[number]) : null}
            onCambiar={(v) => {
              hapticFeedback.selection();
              setBorrador((b) => ({ ...b, [campo]: v }));
            }}
          />
        </View>
      </Hoja>
    );
  };

  return (
    <Pantalla
      angosta={!tablet}
      encabezado={<EncabezadoApp titulo="Límites y bloqueo" subtitulo="Controla cuánto sale de tu cuenta" onAtras={() => navigation.goBack()} />}
      pie={pref ? <BotonDegradado texto="Guardar límites" icono="checkmark" onPress={guardar} cargando={guardando} deshabilitado={!cambiado || !valido} /> : undefined}
    >
      {cargando ? (
        <View className="gap-3">
          <Skeleton height={90} className="rounded-tarjeta" />
          <Skeleton height={200} className="rounded-tarjeta" />
        </View>
      ) : !pref ? (
        <Aviso icono="cloud-offline-outline" mensaje="No pudimos leer tus límites." accion="Volver" onAccion={() => navigation.goBack()} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.s} className={pref.pagos_pausados ? "border-2 border-ambar" : ""}>
              <FilaInterruptor
                icono={pref.pagos_pausados ? "pause-circle-outline" : "lock-open-outline"}
                titulo="Pausar todos los pagos"
                detalle={
                  pref.pagos_pausados
                    ? "Pausados: nadie puede sacar dinero de tu cuenta. Sigues recibiendo."
                    : "Úsalo si perdiste tu teléfono o ves algo raro. Lo reactivas cuando quieras."
                }
                valor={pref.pagos_pausados}
                onCambiar={pausar}
              />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <TituloSeccion titulo="Límites diarios" />
            <View className={tablet ? "flex-row gap-4" : "gap-4"}>
              {bloque("limite_envio_diario", "Envíos y pagos con QR", "A otras cuentas FlashPay", "paper-plane-outline")}
              {bloque("limite_servicios_diario", "Servicios y recargas", "Luz, agua, internet y celular", "flash-outline")}
            </View>
          </Aparece>
          <Aparece indice={2}>
            <View className="flex-row items-start gap-2 px-1">
              <Ionicons name="information-circle-outline" size={18} color={paleta.gris} />
              <Text className="flex-1 text-[13px] leading-[18px] text-gris">
                Los límites se cuentan desde las 00:00 de cada día. Si una operación los supera, te avisamos cuánto te queda.
              </Text>
            </View>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
};

export default PantallaLimites;
