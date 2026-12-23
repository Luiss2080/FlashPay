import React, { useState, useEffect } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "../../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { hapticFeedback } from "../../utils/haptics";
import { Ionicons } from "@expo/vector-icons";
import * as LocalAuthentication from "expo-local-authentication";
import { cabeceras } from "../../ui/imagenes";
import {
  Aparece,
  BotonDegradado,
  Campo,
  CuentaDemo,
  CuentasDemo,
  DialogoApp,
  Redes,
  Hoja,
  ImagenAncha,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

/** Cuentas de los seeders, para entrar rápido mientras se prueba la app. */
const CUENTAS_DEMO: CuentaDemo[] = [
  { etiqueta: "Luis", detalle: "Con metas", icono: "person", email: "admin@flashpay.com", clave: "123456" },
  { etiqueta: "Juan", detalle: "Para recibir", icono: "person-outline", email: "juan@flashpay.com", clave: "123456" },
];

/** Correo guardado cuando el usuario marca «Recordarme». */
const CLAVE_RECORDAR = "login_correoRecordado";

const PantallaLogin = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [hasBiometrics, setHasBiometrics] = useState(false);
  const [recordar, setRecordar] = useState(false);
  const [aviso, setAviso] = useState<{ titulo: string; mensaje: string } | null>(null);

  useEffect(() => {
    if (route.params?.sesionVencida) {
      setAviso({ titulo: "Tu sesión venció", mensaje: "Por seguridad, vuelve a ingresar con tu correo y contraseña." });
      navigation.setParams({ sesionVencida: undefined });
    }
  }, [route.params?.sesionVencida, navigation]);

  useEffect(() => {
    checkOnboarding();
    checkBiometrics();
    cargarRecordado();
    // Solo al abrir la pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cargarRecordado = async () => {
    const correo = await AsyncStorage.getItem(CLAVE_RECORDAR);
    if (correo) {
      setRecordar(true);
      formik.setFieldValue("email", correo);
    }
  };

  const checkOnboarding = async () => {
    const hasSeen = await AsyncStorage.getItem("hasSeenOnboarding");
    if (!hasSeen) {
      navigation.replace("Onboarding");
    }
  };

  const checkBiometrics = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    // Solo si la persona la activó en Seguridad y su sesión sigue guardada.
    const activada = (await AsyncStorage.getItem("biometricsEnabled")) === "true";
    const sesion = await AsyncStorage.getItem("userToken");
    setHasBiometrics(compatible && enrolled && activada && !!sesion);
  };
  const handleBiometricLogin = async () => {
    hapticFeedback.light();
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Ingresa a FlashPay",
      fallbackLabel: "Usar contraseña",
    });

    if (result.success) {
      hapticFeedback.success();
      const token = await AsyncStorage.getItem("userToken");
      if (token) {
        navigation.replace("Home");
      } else {
        hapticFeedback.warning();
        setAviso({
          titulo: "Primero inicia sesión",
          mensaje: "Entra una vez con tu correo y contraseña para usar la huella o el rostro.",
        });
      }
    } else {
      hapticFeedback.error();
    }
  };

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .trim()
        .email("Escribe un correo válido")
        .required("Escribe tu correo"),
      password: Yup.string().required("Escribe tu contraseña"),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      hapticFeedback.light();
      try {
        const email = values.email.trim();
        const response = await api.post("/auth/login", { ...values, email });
        if (response.data.status === "success") {
          hapticFeedback.success();
          await AsyncStorage.setItem("userToken", response.data.token);
          await AsyncStorage.setItem(
            "userData",
            JSON.stringify(response.data.user),
          );
          if (recordar) await AsyncStorage.setItem(CLAVE_RECORDAR, email);
          else await AsyncStorage.removeItem(CLAVE_RECORDAR);
          navigation.replace("Home");
        } else {
          hapticFeedback.error();
          setAviso({
            titulo: "No pudimos entrar",
            mensaje: response.data.message || "Correo o contraseña incorrectos.",
          });
        }
      } catch (error: any) {
        hapticFeedback.error();
        let errorMessage = "No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.";
        if (error.response) {
          errorMessage =
            error.response.data?.message === "Credenciales incorrectas"
              ? "Correo o contraseña incorrectos."
              : error.response.data?.message || `Error ${error.response.status}`;
        }
        setAviso({ titulo: "No pudimos entrar", mensaje: errorMessage });
      } finally {
        setLoading(false);
      }
    },
  });

  const errorEmail = formik.touched.email && formik.errors.email;
  const errorClave = formik.touched.password && formik.errors.password;

  return (
    <View className="flex-1 bg-superficie">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="grow"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Cabecera: la imagen ya trae el logo, «FlashPay» y el eslogan dibujados. */}
          <View className="bg-superficie" style={{ paddingTop: insets.top }}>
            <ImagenAncha
              source={cabeceras.login}
              proporcion={1536 / 977}
              accessible
              accessibilityRole="header"
              accessibilityLabel="FlashPay. Tu billetera digital, al instante"
            />
          </View>

          {/* 1536 × 977: la parte de abajo de la cabecera es blanca, por eso la tarjeta la cubre.
              En tablet la tarjeta no pasa de 520 px y va centrada. */}
          <Aparece indice={1} style={{ marginTop: -64, marginHorizontal: 20, maxWidth: 520, width: "100%", alignSelf: "center" }}>
            <Hoja relleno={24}>
              <View className="flex-row items-center">
                <View className="mr-2.5 h-[22px] w-1 rounded-sm bg-ambar" />
                <Text className="text-[22px] font-extrabold text-tinta">Iniciar sesión</Text>
              </View>
              <Text className="mb-5 mt-1 text-[14px] text-gris">Accede a tu cuenta para continuar</Text>

              <Campo
                etiqueta="Correo"
                icono="mail-outline"
                placeholder="tucorreo@ejemplo.com"
                value={formik.values.email}
                onChangeText={formik.handleChange("email")}
                onBlur={formik.handleBlur("email")}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                error={errorEmail}
              />
              <Campo
                etiqueta="Contraseña"
                icono="lock-closed-outline"
                placeholder="Tu contraseña"
                value={formik.values.password}
                onChangeText={formik.handleChange("password")}
                onBlur={formik.handleBlur("password")}
                secreto
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={() => formik.handleSubmit()}
                error={errorClave}
              />

              <View className="mb-5 mt-0.5 flex-row items-center justify-between">
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: recordar }}
                  onPress={() => setRecordar((v) => !v)}
                  className="flex-row items-center"
                  hitSlop={6}
                >
                  <Ionicons
                    name={recordar ? "checkbox" : "square-outline"}
                    size={22}
                    color={paleta.marca}
                  />
                  <Text className="ml-1.5 text-[14px] text-tinta">Recordarme</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="link"
                  onPress={() => navigation.navigate("ForgotPassword")}
                  hitSlop={6}
                >
                  <Text className="text-[14px] font-bold text-marca">¿Olvidaste tu contraseña?</Text>
                </Pressable>
              </View>

              <CuentasDemo
                cuentas={CUENTAS_DEMO}
                elegida={formik.values.email.trim().toLowerCase()}
                onElegir={(c) => {
                  hapticFeedback.light();
                  formik.setValues({ ...formik.values, email: c.email, password: c.clave });
                  formik.setErrors({});
                }}
              />

              <BotonDegradado
                texto="Ingresar"
                icono="log-in-outline"
                onPress={() => formik.handleSubmit()}
                cargando={loading}
              />

              {hasBiometrics && (
                <Pressable
                  accessibilityRole="button"
                  className="mt-4 flex-row items-center justify-center rounded-full border-[1.5px] border-linea py-3"
                  onPress={handleBiometricLogin}
                >
                  <Ionicons name="finger-print" size={26} color={paleta.marca} />
                  <Text className="ml-2 text-[15px] font-semibold text-tinta">Ingresar con huella o rostro</Text>
                </Pressable>
              )}
            </Hoja>
          </Aparece>

          <View className="mt-6 flex-row items-center justify-center gap-1.5">
            <Text className="text-[14px] text-gris">¿No tienes cuenta?</Text>
            <Pressable accessibilityRole="button" onPress={() => navigation.navigate("Register")} hitSlop={6}>
              <Text className="text-[14px] font-bold text-marca">Regístrate aquí</Text>
            </Pressable>
          </View>
          <Redes />
          <View className="flex-1" />
          {/* Ola de marca con el eslogan «Paga fácil, paga con FlashPay» dibujado. */}
          <ImagenAncha
            source={cabeceras.pieLogin}
            proporcion={1536 / 466}
            style={{ marginTop: 16 }}
            accessibilityLabel="Paga fácil, paga con FlashPay"
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <DialogoApp
        visible={!!aviso}
        icono="alert-circle-outline"
        titulo={aviso?.titulo ?? ""}
        mensaje={aviso?.mensaje}
        onAceptar={() => setAviso(null)}
      />
    </View>
  );
};

export default PantallaLogin;
