import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { getInitials } from "../../utils/avatarUtils";
import { espacios, neutros } from "../../ui/tokens";
import {
  Aparece,
  BotonRedondo,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from "../../components/ui";

const conEspacios = (t: string) => String(t || "").replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3");

/** Mi perfil: datos de la cuenta y accesos a ajustes, ayuda y cierre de sesión. */
const PantallaPerfil = () => {
  const navigation = useNavigation<any>();
  const { confirmar } = useDialogos();
  const [usuario, setUsuario] = useState<any>(null);

  // Se relee al volver de «Editar perfil».
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem("userData").then((g) => setUsuario(g ? JSON.parse(g) : null));
    }, []),
  );

  const salir = async () => {
    hapticFeedback.warning();
    const ok = await confirmar({
      titulo: "¿Cerrar sesión?",
      mensaje: "Tendrás que volver a ingresar con tu correo y contraseña.",
      icono: "log-out-outline",
      textoAceptar: "Cerrar sesión",
    });
    if (!ok) return;
    await AsyncStorage.multiRemove(["userToken", "userData"]);
    navigation.reset({ index: 0, routes: [{ name: "Login" }] });
  };

  const nombre = usuario?.nombre || "Tu cuenta";
  const ir = (ruta: string) => () => navigation.navigate(ruta);

  return (
    <Pantalla
      conBarraInferior
      solape={44}
      encabezado={
        <EncabezadoApp
          titulo="Mi perfil"
          solape={44}
          acciones={<BotonRedondo icono="color-palette-outline" etiqueta="Personalizar" onPress={ir("Customization")} />}
        >
          <View style={estilos.identidad}>
            <View style={estilos.avatar}>
              <Text style={estilos.iniciales}>{getInitials(nombre)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={estilos.nombre} numberOfLines={1}>
                {nombre}
              </Text>
              {usuario?.email ? <Text style={estilos.dato}>{usuario.email}</Text> : null}
              {usuario?.telefono ? <Text style={estilos.dato}>{conEspacios(usuario.telefono)}</Text> : null}
            </View>
          </View>
        </EncabezadoApp>
      }
    >
      {/* La hoja de «Mi cuenta» es la que se monta sobre la cabecera, como en CrucePass. */}
      <Aparece>
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="person-outline" texto="Editar perfil" detalle="Nombre, correo y celular" onPress={ir("ProfileEdit")} />
          <OpcionHoja icono="shield-checkmark-outline" texto="Seguridad" detalle="Contraseña, huella y límites" onPress={ir("SecuritySettings")} />
          <OpcionHoja icono="qr-code-outline" texto="Cobrar con QR" onPress={ir("ReceiveMoney")} />
          <OpcionHoja icono="people-outline" texto="Mis contactos" onPress={ir("Favorites")} />
          <OpcionHoja icono="flag-outline" texto="Mis metas de ahorro" onPress={ir("Metas")} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <TituloSeccion titulo="Ayuda" />
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="help-circle-outline" texto="Centro de ayuda" detalle="Preguntas frecuentes" onPress={ir("Help")} />
          <OpcionHoja icono="chatbubbles-outline" texto="Escribir a soporte" onPress={ir("SupportTicket")} />
          <OpcionHoja icono="document-text-outline" texto="Términos y condiciones" onPress={ir("Terms")} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="log-out-outline" texto="Cerrar sesión" peligro onPress={salir} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  identidad: { flexDirection: "row", alignItems: "center", gap: espacios.m, marginTop: espacios.m },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
  },
  iniciales: { fontSize: 22, fontWeight: "800", color: colors.onSecondary },
  nombre: { fontSize: 19, fontWeight: "800", color: "#FFFFFF" },
  dato: { fontSize: 13.5, color: "rgba(255,255,255,0.88)", marginTop: 2 },
});

export default PantallaPerfil;
