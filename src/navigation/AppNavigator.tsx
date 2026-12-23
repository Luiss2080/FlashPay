import React, { useEffect } from "react";
import { Platform } from "react-native";
import { LinkingOptions, NavigationContainer, createNavigationContainerRef } from "@react-navigation/native";
import { registrarSesionVencida } from "../services/api";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

// Importaciones actualizadas (Español)
import PantallaLogin from "../views/autenticacion/PantallaLogin";
import PantallaInicio from "../views/inicio/PantallaInicio";
import PantallaPerfil from "../views/perfil/PantallaPerfil";
import PantallaEscanearQR from "../views/operaciones/PantallaEscanearQR";
import PantallaComprobante from "../views/operaciones/PantallaComprobante";
import PantallaTransferencia from "../views/operaciones/PantallaTransferencia";
import PantallaServicios from "../views/operaciones/PantallaServicios";
import PantallaRecargaCelular from "../views/operaciones/PantallaRecargaCelular";
import PantallaDeposito from "../views/operaciones/PantallaDeposito";
import PantallaPromociones from "../views/promociones/PantallaPromociones";
import PantallaHistorial from "../views/inicio/PantallaHistorial";
import PantallaAyuda from "../views/perfil/PantallaAyuda";
import PantallaTicketSoporte from "../views/soporte/PantallaTicketSoporte";
import PantallaFavoritos from "../views/contactos/PantallaFavoritos";
import PantallaEditarPerfil from "../views/perfil/PantallaEditarPerfil";
import PantallaSeguridad from "../views/perfil/PantallaSeguridad";
import PantallaCambiarClave from "../views/perfil/PantallaCambiarClave";
import PantallaCobrar from "../views/operaciones/PantallaCobrar";
import PantallaTerminos from "../views/perfil/PantallaTerminos";
import PantallaDetalleTransaccion from "../views/inicio/PantallaDetalleTransaccion";
import PantallaRecuperarClave from "../views/autenticacion/PantallaRecuperarClave";
import PantallaRegistro from "../views/autenticacion/PantallaRegistro";
import PantallaBienvenida from "../views/autenticacion/PantallaBienvenida";
import PantallaNotificaciones from "../views/inicio/PantallaNotificaciones";

import PantallaPreferencias from "../views/perfil/PantallaPreferencias";
import PantallaLimites from "../views/perfil/PantallaLimites";
import PantallaAcercaDe from "../views/perfil/PantallaAcercaDe";
import PantallaReclamos from "../views/soporte/PantallaReclamos";
import PantallaReclamoDetalle from "../views/soporte/PantallaReclamoDetalle";
import PantallaMetas from "../views/metas/PantallaMetas";
import PantallaCrearMeta from "../views/metas/PantallaCrearMeta";
import PantallaEstadisticas from "../views/estadisticas/PantallaEstadisticas";

import { BarraInferior } from "../components/ui/BarraInferior";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <BarraInferior {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Inicio" component={PantallaInicio} />
      <Tab.Screen name="Historial" component={PantallaHistorial} />
      <Tab.Screen
        name="QR"
        component={PantallaEscanearQR}
        options={{ title: "Escanear" }}
      />
      <Tab.Screen name="Promos" component={PantallaPromociones} />
      <Tab.Screen name="Perfil" component={PantallaPerfil} />
    </Tab.Navigator>
  );
};

export const navegacion = createNavigationContainerRef<any>();

/**
 * Enlaces profundos flashpay:// (solo en el teléfono; en web la app no cambia la URL).
 * flashpay://cobrar, flashpay://enviar, flashpay://recargar, flashpay://metas,
 * flashpay://notificaciones y flashpay://recuperar. Si no hay sesión, el servidor
 * responde 401 y la app vuelve al ingreso.
 */
export const enlaces: LinkingOptions<any> = {
  prefixes: ["flashpay://"],
  config: {
    screens: {
      Login: "ingresar",
      ForgotPassword: "recuperar",
      ReceiveMoney: "cobrar",
      Transfer: "enviar",
      Deposit: "recargar",
      Metas: "metas",
      Notifications: "notificaciones",
    },
  },
};

const AppNavigator = () => {
  useEffect(() => {
    registrarSesionVencida(() => {
      if (navegacion.isReady()) navegacion.reset({ index: 0, routes: [{ name: "Login", params: { sesionVencida: true } }] });
    });
    return () => registrarSesionVencida(null);
  }, []);

  return (
    <NavigationContainer ref={navegacion} linking={Platform.OS === "web" ? undefined : enlaces}>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen
          name="Login"
          component={PantallaLogin}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Home"
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />

        {/* Pantallas de Operaciones (Fuera del Tab) */}
        <Stack.Screen
          name="Transfer"
          component={PantallaTransferencia}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Services"
          component={PantallaServicios}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TopUp"
          component={PantallaRecargaCelular}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Deposit"
          component={PantallaDeposito}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="EscanearQR"
          component={PantallaEscanearQR}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Comprobante"
          component={PantallaComprobante}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Help"
          component={PantallaAyuda}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Notifications"
          component={PantallaNotificaciones}
          options={{ headerShown: false }}
        />

        {/* Customization & New Features */}
        <Stack.Screen
          name="Customization"
          component={PantallaPreferencias}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ProfileEdit"
          component={PantallaEditarPerfil}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ChangePassword"
          component={PantallaCambiarClave}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SecuritySettings"
          component={PantallaSeguridad}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ReceiveMoney"
          component={PantallaCobrar}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SupportTicket"
          component={PantallaTicketSoporte}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Favorites"
          component={PantallaFavoritos}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Terms"
          component={PantallaTerminos}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TransactionDetail"
          component={PantallaDetalleTransaccion}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Register"
          component={PantallaRegistro}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={PantallaRecuperarClave}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Onboarding"
          component={PantallaBienvenida}
          options={{ headerShown: false }}
        />

        {/* Metas */}
        <Stack.Screen
          name="Metas"
          component={PantallaMetas}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CreateMeta"
          component={PantallaCrearMeta}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Estadisticas"
          component={PantallaEstadisticas}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Preferencias"
          component={PantallaPreferencias}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Limites"
          component={PantallaLimites}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AcercaDe"
          component={PantallaAcercaDe}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Reclamos"
          component={PantallaReclamos}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ReclamoDetalle"
          component={PantallaReclamoDetalle}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
