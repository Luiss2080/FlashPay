import React, { useCallback, useState } from "react";
import { RefreshControl, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { soles } from "../../utils/formato";
import { Preferencias, guardarPreferencias, leerPreferencias } from "../../services/preferencias";
import { espacios } from "../../ui/tokens";
import { useDiseno } from "../../ui/responsive";
import { Skeleton } from "../../components/common/Skeleton";
import {
  Aparece,
  Aviso,
  EncabezadoApp,
  FilaInterruptor,
  Hoja,
  OpcionHoja,
  Pantalla,
  SelectorTarjetas,
  TituloSeccion,
  useDialogos,
} from "../../components/ui";
import { Apariencia, useTema } from "../../ui/tema";
import { TAMANOS_TEXTO, TamanoTexto } from "../../ui/escalaTexto";

/** Preferencias de la cuenta, guardadas en el backend: avisos, privacidad y accesos a límites. */
const PantallaPreferencias = () => {
  const { paleta, ajustes, cambiar: cambiarAjustes } = useTema();
  const navigation = useNavigation<any>();
  const { tablet } = useDiseno();
  const { confirmar, toast } = useDialogos();
  const [pref, setPref] = useState<Preferencias | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    setPref(await leerPreferencias());
    setCargando(false);
    setRefrescando(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const cambiar = async (campo: keyof Preferencias, valor: boolean) => {
    if (!pref) return;
    hapticFeedback.selection();
    const antes = pref;
    setPref({ ...pref, [campo]: valor });
    try {
      setPref(await guardarPreferencias({ [campo]: valor }));
      toast({ mensaje: "Guardado", icono: "checkmark-circle", duracion: 1800 });
    } catch (e: any) {
      setPref(antes);
      toast({ mensaje: e.message, icono: "cloud-offline-outline" });
    }
  };

  const verBienvenida = async () => {
    const ok = await confirmar({
      titulo: "¿Ver la bienvenida otra vez?",
      mensaje: "Te mostraremos la presentación de FlashPay. Tu sesión no se cierra.",
      icono: "sparkles-outline",
      textoAceptar: "Ver ahora",
    });
    if (ok) navigation.navigate("Onboarding");
  };

  const elegirApariencia = (apariencia: Apariencia) => {
    hapticFeedback.selection();
    cambiarAjustes({ apariencia });
  };
  const elegirTamano = (tamano: TamanoTexto) => {
    hapticFeedback.selection();
    cambiarAjustes({ tamano });
  };

  // Va primero y no depende del servidor: se guarda en este dispositivo.
  const apariencia = (
    <Hoja relleno={espacios.l}>
      <View className="gap-4">
        <SelectorTarjetas
          etiqueta="Tema"
          valor={ajustes.apariencia}
          onCambiar={elegirApariencia}
          opciones={[
            { valor: "claro", texto: "Claro", icono: "sunny-outline" },
            { valor: "oscuro", texto: "Oscuro", icono: "moon-outline" },
            { valor: "sistema", texto: "Sistema", icono: "phone-portrait-outline" },
          ]}
        />
        <SelectorTarjetas
          etiqueta="Tamaño del texto"
          valor={ajustes.tamano}
          onCambiar={elegirTamano}
          opciones={TAMANOS_TEXTO.map((t, i) => ({ valor: t.valor, texto: t.texto, muestra: { texto: "Aa", tamano: 15 + i * 4 } }))}
        />
        <Text className="text-[12.5px] leading-[18px] text-gris">El tema y el tamaño del texto se guardan en este dispositivo.</Text>
      </View>
    </Hoja>
  );

  const avisos = pref ? (
    <View>
      <TituloSeccion titulo="Notificaciones" />
      <Hoja relleno={espacios.s}>
        <FilaInterruptor
          icono="swap-horizontal-outline"
          titulo="Movimientos"
          detalle="Cuando alguien te envía dinero."
          valor={pref.avisos_movimientos}
          onCambiar={(v) => cambiar("avisos_movimientos", v)}
        />
        <FilaInterruptor
          icono="pricetag-outline"
          titulo="Promociones"
          detalle="Descuentos y novedades de FlashPay."
          valor={pref.avisos_promos}
          onCambiar={(v) => cambiar("avisos_promos", v)}
          separador
        />
        <FilaInterruptor
          icono="shield-checkmark-outline"
          titulo="Seguridad"
          detalle="Cambios en tu cuenta, como pausar los pagos."
          valor={pref.avisos_seguridad}
          onCambiar={(v) => cambiar("avisos_seguridad", v)}
          separador
        />
      </Hoja>
    </View>
  ) : null;

  const privacidad = pref ? (
    <View>
      <TituloSeccion titulo="Privacidad y límites" />
      <Hoja relleno={espacios.s}>
        <FilaInterruptor
          icono="eye-off-outline"
          titulo="Ocultar saldo al abrir"
          detalle="En el inicio verás «S/ •••••» hasta que toques el ojo."
          valor={pref.ocultar_saldo}
          onCambiar={(v) => cambiar("ocultar_saldo", v)}
        />
        <OpcionHoja
          icono={pref.pagos_pausados ? "pause-circle-outline" : "speedometer-outline"}
          texto="Límites y bloqueo"
          detalle={
            pref.pagos_pausados
              ? "Tus pagos están pausados"
              : `Envíos hasta ${soles(pref.limite_envio_diario)} al día`
          }
          onPress={() => navigation.navigate("Limites")}
        />
      </Hoja>
      <View className="h-5" />
      <TituloSeccion titulo="La app" />
      <Hoja relleno={espacios.s}>
        <OpcionHoja icono="sparkles-outline" texto="Ver la bienvenida" detalle="La presentación de la app" onPress={verBienvenida} />
        <OpcionHoja icono="information-circle-outline" texto="Acerca de FlashPay" detalle="Versión y datos de la app" onPress={() => navigation.navigate("AcercaDe")} />
      </Hoja>
    </View>
  ) : null;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Preferencias" subtitulo="Apariencia, avisos y privacidad" onAtras={() => navigation.goBack()} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={paleta.marca} />}
    >
      <Aparece>{apariencia}</Aparece>
      {cargando ? (
        <View className="gap-3">
          <Skeleton height={220} className="rounded-tarjeta" />
          <Skeleton height={160} className="rounded-tarjeta" />
        </View>
      ) : !pref ? (
        <Aviso icono="cloud-offline-outline" mensaje="No pudimos leer tus preferencias." accion="Reintentar" onAccion={() => { setCargando(true); cargar(); }} />
      ) : tablet ? (
        <Aparece>
          <View className="flex-row items-start gap-5">
            <View className="flex-1">{avisos}</View>
            <View className="flex-1">{privacidad}</View>
          </View>
        </Aparece>
      ) : (
        <>
          <Aparece>{avisos}</Aparece>
          <Aparece indice={1}>{privacidad}</Aparece>
        </>
      )}
      {pref ? (
        <Text className="text-center text-[12.5px] text-gris">Tus preferencias se guardan en tu cuenta y se aplican en todos tus dispositivos.</Text>
      ) : null}
    </Pantalla>
  );
};

export default PantallaPreferencias;
