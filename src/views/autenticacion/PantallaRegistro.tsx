import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { REGLAS_CLAVE } from "../../utils/reglasClave";
import { espacios, neutros } from "../../ui/tokens";
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from "../../components/ui";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const soloDigitos = (t: string) => t.replace(/\D/g, "").slice(0, 9);
const conEspacios = (t: string) => t.replace(/(\d{3})(?=\d)/g, "$1 ").trim();

/** Crear cuenta: nombre, celular, correo y contraseña; al terminar entra directo al inicio. */
const PantallaRegistro = () => {
  const navigation = useNavigation<any>();
  const { avisar } = useDialogos();
  const [nombre, setNombre] = useState("");
  const [celular, setCelular] = useState("");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [acepta, setAcepta] = useState(false);
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const incumplida = REGLAS_CLAVE.find((r) => !r.cumple(clave));
  const errores = {
    nombre: nombre.trim().length < 3 ? "Escribe tu nombre completo" : undefined,
    celular: !/^9\d{8}$/.test(celular) ? "9 dígitos que empiecen con 9" : undefined,
    correo: !CORREO.test(correo.trim()) ? "Escribe un correo válido" : undefined,
    clave: !clave ? "Crea una contraseña" : incumplida ? `Falta: ${incumplida.texto.toLowerCase()}` : undefined,
    confirmar: !confirmar ? "Repite la contraseña" : confirmar !== clave ? "Las contraseñas no coinciden" : undefined,
  };
  const hayErrores = Object.values(errores).some(Boolean);
  const ver = (k: keyof typeof errores) => intentado && errores[k];

  const crear = async () => {
    setIntentado(true);
    if (hayErrores || !acepta) {
      hapticFeedback.warning();
      if (!hayErrores && !acepta)
        avisar({ tipo: "info", titulo: "Falta un paso", mensaje: "Para crear tu cuenta acepta los términos y condiciones." });
      return;
    }
    setEnviando(true);
    try {
      const r = await api.post("/auth/register", {
        nombre: nombre.trim(),
        telefono: celular,
        email: correo.trim(),
        password: clave,
      });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      await AsyncStorage.setItem("userToken", r.data.token);
      await AsyncStorage.setItem("userData", JSON.stringify(r.data.user));
      navigation.reset({ index: 0, routes: [{ name: "Home" }] });
    } catch (e: any) {
      hapticFeedback.error();
      avisar({
        tipo: "error",
        titulo: "No se pudo crear la cuenta",
        mensaje: e?.response?.data?.message || "No hay conexión con el servidor. Inténtalo de nuevo.",
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Crear cuenta" subtitulo="Tu billetera lista en un minuto" onAtras={() => navigation.goBack()} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl}>
          <Campo
            etiqueta="Nombre completo"
            icono="person-outline"
            placeholder="Ej. Rosa Díaz"
            autoCapitalize="words"
            autoComplete="name"
            value={nombre}
            onChangeText={setNombre}
            error={ver("nombre")}
          />
          <Campo
            etiqueta="Celular"
            icono="call-outline"
            placeholder="987 654 321"
            keyboardType="phone-pad"
            autoComplete="tel"
            value={conEspacios(celular)}
            onChangeText={(t) => setCelular(soloDigitos(t))}
            error={ver("celular")}
          />
          <Campo
            etiqueta="Correo electrónico"
            icono="mail-outline"
            placeholder="tucorreo@ejemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={correo}
            onChangeText={setCorreo}
            error={ver("correo")}
          />
          <Campo
            etiqueta="Contraseña"
            icono="lock-closed-outline"
            placeholder="Mínimo 8, con letras y números"
            secreto
            autoCapitalize="none"
            value={clave}
            onChangeText={setClave}
            error={ver("clave")}
          />
          <Campo
            etiqueta="Confirmar contraseña"
            icono="checkmark-done-outline"
            placeholder="Repítela"
            secreto
            autoCapitalize="none"
            value={confirmar}
            onChangeText={setConfirmar}
            returnKeyType="done"
            onSubmitEditing={crear}
            error={ver("confirmar")}
          />
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja>
          <TituloSeccion titulo="Tu contraseña debe tener" />
          {REGLAS_CLAVE.map((regla) => {
            const cumple = regla.cumple(clave);
            return (
              <View key={regla.id} style={estilos.regla} accessible accessibilityLabel={`${regla.texto}: ${cumple ? "cumple" : "falta"}`}>
                <Ionicons name={cumple ? "checkmark-circle" : "ellipse-outline"} size={20} color={cumple ? colors.success : neutros.gris} />
                <Text style={[estilos.textoRegla, cumple && { color: neutros.tinta }]}>{regla.texto}</Text>
              </View>
            );
          })}
        </Hoja>
      </Aparece>

      {/* Casilla y enlace separados: tocar la casilla no debe abrir los términos. */}
      <Aparece indice={2}>
        <View style={estilos.filaAcepta}>
          <Pulsa
            accessibilityRole="checkbox"
            accessibilityState={{ checked: acepta }}
            accessibilityLabel="Acepto los términos y condiciones"
            onPress={() => {
              hapticFeedback.selection();
              setAcepta(!acepta);
            }}
            style={estilos.acepta}
          >
            <Ionicons name={acepta ? "checkbox" : "square-outline"} size={24} color={acepta ? colors.primary : neutros.gris} />
            <Text style={estilos.textoAcepta}>Acepto los términos y condiciones</Text>
          </Pulsa>
          <Pulsa accessibilityRole="link" accessibilityLabel="Leer los términos y condiciones" onPress={() => navigation.navigate("Terms")} style={estilos.leer}>
            <Text style={estilos.enlace}>Leer</Text>
          </Pulsa>
        </View>
      </Aparece>

      <Aparece indice={3}>
        <BotonDegradado texto="Crear cuenta" icono="person-add-outline" onPress={crear} cargando={enviando} />
        <Pulsa accessibilityLabel="Ya tengo cuenta, ingresar" onPress={() => navigation.goBack()} style={estilos.volver}>
          <Text style={estilos.textoVolver}>
            ¿Ya tienes cuenta? <Text style={estilos.enlace}>Ingresa</Text>
          </Text>
        </Pulsa>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  regla: { flexDirection: "row", alignItems: "center", gap: espacios.s, paddingVertical: 5 },
  textoRegla: { fontSize: 14, color: neutros.gris },
  filaAcepta: { flexDirection: "row", alignItems: "center", gap: espacios.s },
  acepta: { flex: 1, flexDirection: "row", alignItems: "center", gap: espacios.s, minHeight: 44 },
  leer: { minHeight: 44, paddingHorizontal: espacios.m, justifyContent: "center" },
  textoAcepta: { flex: 1, fontSize: 14, color: neutros.tinta },
  enlace: { color: colors.primary, fontWeight: "700" },
  volver: { minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: espacios.s },
  textoVolver: { fontSize: 14.5, color: neutros.gris },
});

export default PantallaRegistro;
