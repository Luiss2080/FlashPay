import React, { useCallback, useState } from "react";
import { View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { getInitials } from "../../utils/avatarUtils";
import { espacios } from "../../ui/tokens";
import { useDiseno } from "../../ui/responsive";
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
  const { tablet } = useDiseno();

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
          acciones={<BotonRedondo icono="settings-outline" etiqueta="Preferencias" onPress={ir("Preferencias")} />}
        >
          <View className="mt-3 flex-row items-center gap-3">
            <View className="h-16 w-16 items-center justify-center rounded-full border-[3px] border-white/60 bg-ambar">
              <Text className="text-[22px] font-extrabold text-sobreAmbar">{getInitials(nombre)}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-[19px] font-extrabold text-white" numberOfLines={1}>
                {nombre}
              </Text>
              {usuario?.email ? <Text className="mt-0.5 text-[13.5px] text-white/90">{usuario.email}</Text> : null}
              {usuario?.telefono ? <Text className="mt-0.5 text-[13.5px] text-white/90">{conEspacios(usuario.telefono)}</Text> : null}
            </View>
          </View>
        </EncabezadoApp>
      }
    >
      {/* La hoja de «Mi cuenta» es la que se monta sobre la cabecera, como en CrucePass. */}
      <View className={tablet ? "flex-row items-start gap-5" : "gap-5"}>
        <View className={tablet ? "flex-1 gap-5" : "gap-5"}>
          <Aparece>
            <Hoja relleno={espacios.s}>
              <OpcionHoja icono="person-outline" texto="Editar perfil" detalle="Nombre, correo y celular" onPress={ir("ProfileEdit")} />
              <OpcionHoja icono="shield-checkmark-outline" texto="Seguridad" detalle="Contraseña y huella" onPress={ir("SecuritySettings")} />
              <OpcionHoja icono="speedometer-outline" texto="Límites y bloqueo" detalle="Límites diarios y pausa de pagos" onPress={ir("Limites")} />
              <OpcionHoja icono="options-outline" texto="Preferencias" detalle="Tema, tamaño del texto y avisos" onPress={ir("Preferencias")} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <TituloSeccion titulo="Mi dinero" />
            <Hoja relleno={espacios.s}>
              <OpcionHoja icono="pie-chart-outline" texto="Estadísticas" detalle="En qué gastas cada mes" onPress={ir("Estadisticas")} />
              <OpcionHoja icono="flag-outline" texto="Mis metas de ahorro" onPress={ir("Metas")} />
              <OpcionHoja icono="people-outline" texto="Mis contactos" detalle="Favoritos y frecuentes" onPress={ir("Favorites")} />
              <OpcionHoja icono="qr-code-outline" texto="Cobrar con QR" onPress={ir("ReceiveMoney")} />
            </Hoja>
          </Aparece>
        </View>
        <View className={tablet ? "flex-1 gap-5" : "gap-5"}>
          <Aparece indice={2}>
            <TituloSeccion titulo="Ayuda" />
            <Hoja relleno={espacios.s}>
              <OpcionHoja icono="help-circle-outline" texto="Centro de ayuda" detalle="Preguntas frecuentes" onPress={ir("Help")} />
              <OpcionHoja icono="chatbubbles-outline" texto="Mis reclamos y consultas" detalle="Sigue el estado de tus casos" onPress={ir("Reclamos")} />
              <OpcionHoja icono="document-text-outline" texto="Términos y privacidad" onPress={ir("Terms")} />
              <OpcionHoja icono="information-circle-outline" texto="Acerca de FlashPay" onPress={ir("AcercaDe")} />
            </Hoja>
          </Aparece>
          <Aparece indice={3}>
            <Hoja relleno={espacios.s}>
              <OpcionHoja icono="log-out-outline" texto="Cerrar sesión" peligro onPress={salir} />
            </Hoja>
          </Aparece>
        </View>
      </View>
    </Pantalla>
  );
};

export default PantallaPerfil;
