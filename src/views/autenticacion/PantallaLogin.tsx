import React, { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "../../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { hapticFeedback } from "../../utils/haptics";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../utils/theme";
import * as LocalAuthentication from "expo-local-authentication";
import { neutros } from "../../ui/tokens";
import { cabeceras } from "../../ui/imagenes";
import {
  Aparece,
  BotonDegradado,
  Campo,
  CuentaDemo,
  CuentasDemo,
  DialogoApp,
  Hoja,
  ImagenAncha,
} from "../../components/ui";

/** Cuentas de los seeders, para entrar rápido mientras se prueba la app. */
const CUENTAS_DEMO: CuentaDemo[] = [
  { etiqueta: "Luis", detalle: "Con metas", icono: "person", email: "admin@flashpay.com", clave: "123456" },
  { etiqueta: "Juan", detalle: "Para recibir", icono: "person-outline", email: "juan@flashpay.com", clave: "123456" },
];

/** Correo guardado cuando el usuario marca «Recordarme». */
const CLAVE_RECORDAR = "login_correoRecordado";

const PantallaLogin = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [hasBiometrics, setHasBiometrics] = useState(false);
  const [recordar, setRecordar] = useState(false);
  const [aviso, setAviso] = useState<{ titulo: string; mensaje: string } | null>(null);
  const [avisoRegistro, setAvisoRegistro] = useState(false);

  useEffect(() => {
    checkOnboarding();
    checkBiometrics();
    cargarRecordado();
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
    <View style={styles.raiz}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Cabecera: la imagen ya trae el logo, «FlashPay» y el eslogan dibujados. */}
          <View style={[styles.cabecera, { paddingTop: insets.top }]}>
            <ImagenAncha
              source={cabeceras.login}
              proporcion={1536 / 977}
              accessible
              accessibilityRole="header"
              accessibilityLabel="FlashPay. Tu billetera digital, al instante"
            />
          </View>

          <Aparece indice={1} style={styles.tarjetaExterior}>
            <Hoja relleno={24}>
              <View style={styles.tituloFila}>
                <View style={styles.tituloBarra} />
                <Text style={styles.titulo}>Iniciar sesión</Text>
              </View>
              <Text style={styles.subtitulo}>Accede a tu cuenta para continuar</Text>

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

              <View style={styles.filaOpciones}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: recordar }}
                  onPress={() => setRecordar((v) => !v)}
                  style={styles.recordar}
                  hitSlop={6}
                >
                  <Ionicons
                    name={recordar ? "checkbox" : "square-outline"}
                    size={22}
                    color={colors.primary}
                  />
                  <Text style={styles.textoOpcion}>Recordarme</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="link"
                  onPress={() => navigation.navigate("ForgotPassword")}
                  hitSlop={6}
                >
                  <Text style={styles.enlace}>¿Olvidaste tu contraseña?</Text>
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
                  style={styles.biometria}
                  onPress={handleBiometricLogin}
                >
                  <Ionicons name="finger-print" size={26} color={colors.primary} />
                  <Text style={styles.textoBiometria}>Ingresar con huella o rostro</Text>
                </Pressable>
              )}
            </Hoja>
          </Aparece>

          <View style={styles.pie}>
            <Text style={styles.textoPie}>¿No tienes cuenta?</Text>
            <Pressable accessibilityRole="button" onPress={() => setAvisoRegistro(true)} hitSlop={6}>
              <Text style={styles.enlace}>Regístrate aquí</Text>
            </Pressable>
          </View>
          <View style={{ flex: 1 }} />
          {/* Ola de marca con el eslogan «Paga fácil, paga con FlashPay» dibujado. */}
          <ImagenAncha
            source={cabeceras.pieLogin}
            proporcion={1536 / 466}
            style={styles.imagenPie}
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
      <DialogoApp
        visible={avisoRegistro}
        icono="person-add-outline"
        titulo="Registro"
        mensaje="El registro desde la app todavía no está disponible. Pide tu cuenta en soporte."
        onAceptar={() => setAvisoRegistro(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  // Blanco como la parte de arriba de la ola del pie, para que no se vea el corte.
  raiz: { flex: 1, backgroundColor: "#FFFFFF" },
  cabecera: { backgroundColor: "#FFFFFF" },
  // 1536 × 977: la parte de abajo es blanca, por eso la tarjeta la cubre.
  tarjetaExterior: { marginTop: -64, marginHorizontal: 20 },
  imagenPie: { marginTop: 16 },
  tituloFila: { flexDirection: "row", alignItems: "center" },
  tituloBarra: {
    width: 4,
    height: 22,
    borderRadius: 2,
    backgroundColor: colors.secondary,
    marginRight: 10,
  },
  titulo: { fontSize: 22, fontWeight: "800", color: neutros.tinta },
  subtitulo: { marginTop: 4, marginBottom: 20, fontSize: 14, color: neutros.gris },
  filaOpciones: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    marginTop: 2,
  },
  recordar: { flexDirection: "row", alignItems: "center" },
  textoOpcion: { marginLeft: 6, fontSize: 14, color: neutros.tinta },
  enlace: { fontSize: 14, fontWeight: "700", color: colors.primary },
  biometria: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: neutros.linea,
  },
  textoBiometria: { marginLeft: 8, fontSize: 15, fontWeight: "600", color: neutros.tinta },
  pie: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 24, gap: 6 },
  textoPie: { fontSize: 14, color: neutros.gris },
});

export default PantallaLogin;
