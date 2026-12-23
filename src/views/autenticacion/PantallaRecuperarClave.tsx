import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { hapticFeedback } from "../../utils/haptics";
import { REGLAS_CLAVE, codigoCompleto, erroresRestablecer, limpiarCodigo } from "../../utils/reglasClave";
import { espacios } from "../../ui/tokens";
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, IconoMarca, Pantalla, Pulsa, useDialogos } from "../../components/ui";
import { useTema } from "../../ui/tema";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ESPERA_REENVIO = 60;

type Paso = "correo" | "codigo" | "nueva" | "listo";
const PASOS: { paso: Paso; texto: string }[] = [
  { paso: "correo", texto: "Correo" },
  { paso: "codigo", texto: "Código" },
  { paso: "nueva", texto: "Contraseña" },
];

const mensajeDe = (e: any, otro: string) => e?.response?.data?.message || otro;

/** Olvidé mi contraseña: correo, código de 6 dígitos y contraseña nueva. */
const PantallaRecuperarClave = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { avisar, toast } = useDialogos();
  const [paso, setPaso] = useState<Paso>("correo");
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [codigoDev, setCodigoDev] = useState<string | null>(null);
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const errorCorreo = !CORREO.test(correo.trim()) ? "Escribe el correo con el que te registraste" : undefined;
  const errorCodigo = !codigoCompleto(codigo) ? "Escribe los 6 dígitos del código" : undefined;
  const erroresClave = erroresRestablecer(nueva, confirmar);

  const pedirCodigo = async (reenvio = false) => {
    setIntentado(true);
    if (errorCorreo) {
      hapticFeedback.warning();
      return;
    }
    setEnviando(true);
    try {
      const r = await api.post("/auth/forgot-password", { email: correo.trim() });
      hapticFeedback.success();
      // Sin servicio de correo, el servidor de desarrollo devuelve el código para poder probar.
      setCodigoDev(r.data.codigo_dev ?? null);
      setEspera(ESPERA_REENVIO);
      setIntentado(false);
      setPaso("codigo");
      if (reenvio) toast({ mensaje: "Te enviamos un código nuevo", icono: "mail-outline" });
    } catch (e: any) {
      hapticFeedback.error();
      avisar({ tipo: "error", titulo: "No se pudo enviar", mensaje: mensajeDe(e, "Revisa tu conexión e inténtalo de nuevo.") });
    } finally {
      setEnviando(false);
    }
  };

  const verificar = async () => {
    setIntentado(true);
    if (errorCodigo) {
      hapticFeedback.warning();
      return;
    }
    setEnviando(true);
    try {
      await api.post("/auth/verify-code", { email: correo.trim(), codigo });
      hapticFeedback.success();
      setIntentado(false);
      setPaso("nueva");
    } catch (e: any) {
      hapticFeedback.error();
      avisar({ tipo: "error", titulo: "Código incorrecto", mensaje: mensajeDe(e, "Revisa tu conexión e inténtalo de nuevo.") });
      if (e?.response?.status === 429) setCodigo("");
    } finally {
      setEnviando(false);
    }
  };

  const restablecer = async () => {
    setIntentado(true);
    if (erroresClave.nueva || erroresClave.confirmar) {
      hapticFeedback.warning();
      return;
    }
    setEnviando(true);
    try {
      await api.post("/auth/reset-password", { email: correo.trim(), codigo, nueva });
      hapticFeedback.success();
      setPaso("listo");
    } catch (e: any) {
      hapticFeedback.error();
      avisar({ tipo: "error", titulo: "No se pudo cambiar", mensaje: mensajeDe(e, "Revisa tu conexión e inténtalo de nuevo.") });
      if (e?.response?.status === 400 || e?.response?.status === 429) setPaso("codigo");
    } finally {
      setEnviando(false);
    }
  };

  const indice = PASOS.findIndex((p) => p.paso === paso);
  const pasos = (
    <View className="mb-4 flex-row items-center" accessibilityLabel={`Paso ${Math.min(indice + 1, 3)} de 3`}>
      {PASOS.map((p, i) => {
        const hecho = i < indice;
        const actual = i === indice;
        return (
          <React.Fragment key={p.paso}>
            {i > 0 ? <View className={`mx-1.5 h-0.5 flex-1 rounded-full ${hecho || actual ? "bg-marca" : "bg-linea"}`} /> : null}
            <View className="items-center">
              <View className={`h-8 w-8 items-center justify-center rounded-full ${hecho || actual ? "bg-marca-fijo" : "bg-linea"}`}>
                {hecho ? (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                ) : (
                  <Text className={`text-[13px] font-extrabold ${actual ? "text-white" : "text-gris"}`}>{i + 1}</Text>
                )}
              </View>
              <Text className={`mt-1 text-[12px] font-semibold ${actual ? "text-marca" : "text-gris"}`}>{p.texto}</Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );

  return (
    <Pantalla angosta encabezado={<EncabezadoApp titulo="Recuperar contraseña" subtitulo="Te ayudamos a volver a entrar" onAtras={() => navigation.goBack()} />}>
      {paso === "listo" ? (
        <Aparece>
          <Hoja relleno={espacios.xl}>
            <View className="items-center gap-2">
              <View className="h-[72px] w-[72px] items-center justify-center rounded-full bg-exito-suave">
                <Ionicons name="shield-checkmark-outline" size={34} color={paleta.exito} />
              </View>
              <Text className="text-center text-[19px] font-extrabold text-tinta" accessibilityRole="header">
                Listo, ya tienes contraseña nueva
              </Text>
              <Text className="text-center text-[14.5px] leading-[21px] text-gris">Entra con tu correo y la contraseña que acabas de crear.</Text>
            </View>
          </Hoja>
          <View style={{ height: espacios.l }} />
          <BotonDegradado texto="Ir al ingreso" icono="log-in-outline" onPress={() => navigation.goBack()} />
        </Aparece>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl}>
              {pasos}
              {paso === "correo" ? (
                <>
                  <View className="mb-4 flex-row items-center gap-3">
                    <IconoMarca icono="key-outline" />
                    <Text className="flex-1 text-[14px] leading-5 text-gris">Escribe tu correo y te enviaremos un código de 6 dígitos para crear una contraseña nueva.</Text>
                  </View>
                  <Campo
                    etiqueta="Correo electrónico"
                    icono="mail-outline"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    placeholder="tucorreo@ejemplo.com"
                    value={correo}
                    onChangeText={setCorreo}
                    onSubmitEditing={() => pedirCodigo()}
                    returnKeyType="send"
                    error={intentado && errorCorreo}
                  />
                </>
              ) : paso === "codigo" ? (
                <>
                  <Text className="mb-3 text-[14px] leading-5 text-gris">
                    Si <Text className="font-bold text-tinta">{correo.trim()}</Text> tiene cuenta, te llegó un código. Vence en 15 minutos y tienes 5 intentos.
                  </Text>
                  {codigoDev ? (
                    <View
                      className="mb-3 flex-row items-center gap-2 rounded-boton bg-ambar-suave p-3"
                      accessible
                      accessibilityLabel={`Modo de prueba. Tu código es ${codigoDev.split("").join(" ")}`}
                    >
                      <Ionicons name="construct-outline" size={18} color={paleta["ambar-oscuro"]} />
                      <Text className="flex-1 text-[13px] leading-[18px] text-tinta">
                        Modo de prueba (sin correo): tu código es <Text className="font-extrabold">{codigoDev}</Text>
                      </Text>
                    </View>
                  ) : null}
                  <Campo
                    etiqueta="Código de 6 dígitos"
                    icono="keypad-outline"
                    keyboardType="number-pad"
                    autoComplete="one-time-code"
                    textContentType="oneTimeCode"
                    placeholder="000000"
                    maxLength={6}
                    value={codigo}
                    onChangeText={(t) => setCodigo(limpiarCodigo(t))}
                    onSubmitEditing={verificar}
                    returnKeyType="done"
                    error={intentado && errorCodigo}
                  />
                  <View className="flex-row items-center justify-between">
                    <Pulsa
                      accessibilityLabel="Cambiar el correo"
                      onPress={() => {
                        setPaso("correo");
                        setCodigo("");
                      }}
                      className="min-h-[44px] justify-center"
                    >
                      <Text className="text-[14px] font-bold text-marca">Cambiar correo</Text>
                    </Pulsa>
                    <Pulsa
                      accessibilityLabel={espera > 0 ? `Podrás reenviar en ${espera} segundos` : "Reenviar el código"}
                      accessibilityState={{ disabled: espera > 0 }}
                      disabled={espera > 0 || enviando}
                      onPress={() => pedirCodigo(true)}
                      className="min-h-[44px] justify-center"
                    >
                      <Text className={`text-[14px] font-bold ${espera > 0 ? "text-gris" : "text-marca"}`}>
                        {espera > 0 ? `Reenviar en ${espera} s` : "Reenviar código"}
                      </Text>
                    </Pulsa>
                  </View>
                </>
              ) : (
                <>
                  <Campo
                    etiqueta="Contraseña nueva"
                    icono="lock-closed-outline"
                    secreto
                    autoComplete="new-password"
                    textContentType="newPassword"
                    value={nueva}
                    onChangeText={setNueva}
                    error={intentado && erroresClave.nueva}
                  />
                  <Campo
                    etiqueta="Confirmar contraseña nueva"
                    icono="checkmark-done-outline"
                    secreto
                    autoComplete="new-password"
                    value={confirmar}
                    onChangeText={setConfirmar}
                    onSubmitEditing={restablecer}
                    returnKeyType="done"
                    error={intentado && erroresClave.confirmar}
                  />
                  {REGLAS_CLAVE.map((regla) => {
                    const cumple = regla.cumple(nueva);
                    return (
                      <View key={regla.id} className="flex-row items-center py-1" accessible accessibilityLabel={`${regla.texto}: ${cumple ? "cumple" : "falta"}`}>
                        <Ionicons name={cumple ? "checkmark-circle" : "ellipse-outline"} size={20} color={cumple ? paleta.exito : paleta.gris} />
                        <Text className={`ml-2 text-[14px] ${cumple ? "text-tinta" : "text-gris"}`}>{regla.texto}</Text>
                      </View>
                    );
                  })}
                </>
              )}
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            {paso === "correo" ? (
              <BotonDegradado texto="Enviar código" icono="send-outline" onPress={() => pedirCodigo()} cargando={enviando} />
            ) : paso === "codigo" ? (
              <BotonDegradado texto="Verificar código" icono="shield-checkmark-outline" onPress={verificar} cargando={enviando} />
            ) : (
              <BotonDegradado texto="Guardar contraseña" icono="save-outline" onPress={restablecer} cargando={enviando} />
            )}
          </Aparece>
          <Aparece indice={2}>
            <Pulsa accessibilityLabel="Volver al ingreso" onPress={() => navigation.goBack()} className="min-h-[48px] items-center justify-center">
              <Text className="text-[14.5px] font-bold text-marca">¿La recordaste? Volver al ingreso</Text>
            </Pulsa>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
};

export default PantallaRecuperarClave;
