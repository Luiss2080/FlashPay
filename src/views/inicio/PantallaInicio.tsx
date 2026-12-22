import React, { useEffect, useState } from "react";
import { ImageBackground, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { getAvatarColor, getInitials } from "../../utils/avatarUtils";
import { hapticFeedback } from "../../utils/haptics";
import { saludo } from "../../utils/saludo";
import { Skeleton } from "../../components/common/Skeleton";
import { espacios, neutros, radios } from "../../ui/tokens";
import { cabeceras, tarjetas, vacios } from "../../ui/imagenes";
import {
  AccesoRapido,
  Aparece,
  Aviso,
  BotonRedondo,
  EncabezadoApp,
  Hoja,
  IconoMarca,
  Pantalla,
  Pulsa,
  TituloSeccion,
} from "../../components/ui";

const SOLAPE = 64;

/** Inicio: saludo, saldo, accesos rápidos, favoritos y últimos movimientos. */
const PantallaInicio = () => {
  const navigation = useNavigation<any>();
  const [userData, setUserData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const [showBalance, setShowBalance] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async () => {
    setErrorCarga(false);
    try {
      const storedUser = await AsyncStorage.getItem("userData");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setUserData(user);

        const response = await api.get(
          `/api/home-data?id_usuario=${user.id_usuario}`,
        );
        if (response.data.status === "success") {
          const saldo = response.data.data.user.saldo;
          setUserData((prev: any) => ({ ...prev, saldo }));
          // Guarda el saldo al día para las demás pantallas (Enviar lo muestra).
          await AsyncStorage.setItem("userData", JSON.stringify({ ...user, saldo }));
          setTransactions(response.data.data.transactions || []);
          setNotifications(response.data.data.notifications || []);
          setContacts(response.data.data.contacts || []);
        }
      }
    } catch (error) {
      setErrorCarga(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      checkPreferences();
    }, []),
  );

  const checkPreferences = async () => {
    try {
      const hideVal = await AsyncStorage.getItem("setting_hideBalance");
      // "Ocultar saldo" switch:
      // If true -> Start Hidden (showBalance = false).
      // If false -> Start Visible (showBalance = true).
      // Default is false (Hidden) in state, but logic implies the switch controls "Startup state".
      // If setting is NULL (never set), default to HIDDEN (don't change state).
      if (hideVal === "false") {
        setShowBalance(true);
      } else if (hideVal === "true") {
        setShowBalance(false);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const onRefresh = () => {
    hapticFeedback.light();
    setRefreshing(true);
    fetchDashboardData();
  };

  const toggleBalance = () => {
    hapticFeedback.selection();
    setShowBalance(!showBalance);
  };

  const promos = notifications.filter((n) => n.tipo === "promo");
  const nombre = userData?.nombre?.split(" ")[0] || "";
  const ir = (ruta: string, params?: object) => {
    hapticFeedback.selection();
    navigation.navigate(ruta, params);
  };

  const encabezado = (
    <EncabezadoApp
      titulo={nombre ? `Hola, ${nombre}` : "Hola"}
      subtitulo={saludo(new Date())}
      imagen={cabeceras.inicio}
      solape={SOLAPE}
      izquierda={
        <Pulsa
          accessibilityLabel="Ver mi perfil"
          onPress={() => ir("Perfil")}
          style={[estilos.avatar, { backgroundColor: getAvatarColor(userData?.nombre || "FlashPay") }]}
        >
          <Text style={estilos.textoAvatar}>{getInitials(userData?.nombre || "")}</Text>
        </Pulsa>
      }
      acciones={
        <BotonRedondo
          icono="notifications-outline"
          etiqueta="Notificaciones"
          contador={notifications.length}
          onPress={() => ir("Notifications")}
        />
      }
    />
  );

  if (loading && !refreshing) {
    return (
      <Pantalla encabezado={encabezado} solape={SOLAPE} conBarraInferior>
        <Hoja>
          <Skeleton width={120} height={14} />
          <Skeleton width={200} height={36} style={{ marginTop: 12 }} />
        </Hoja>
        <View style={estilos.filaAccesos}>
          {[0, 1, 2, 3].map((n) => (
            <Skeleton key={n} width={72} height={96} style={{ borderRadius: radios.boton }} />
          ))}
        </View>
        <Skeleton width="100%" height={70} style={{ borderRadius: radios.boton }} />
        <Skeleton width="100%" height={70} style={{ borderRadius: radios.boton }} />
      </Pantalla>
    );
  }

  return (
    <Pantalla
      encabezado={encabezado}
      solape={SOLAPE}
      conBarraInferior
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      {/* Saldo */}
      <Aparece>
        {/* Tarjeta FlashPay (imagen): chip arriba a la izquierda, marca abajo a la derecha. */}
        <ImageBackground
          source={tarjetas.flashpay}
          resizeMode="stretch"
          style={estilos.saldo}
          imageStyle={{ borderRadius: radios.tarjeta }}
          accessibilityIgnoresInvertColors
        >
          <View style={estilos.saldoArriba}>
            <Pulsa
              accessibilityLabel="Pagar con QR"
              onPress={() => {
                hapticFeedback.medium();
                navigation.navigate("QR");
              }}
              style={estilos.botonQR}
            >
              <Ionicons name="qr-code" size={18} color={colors.onSecondary} />
              <Text style={estilos.textoQR}>Pagar con QR</Text>
            </Pulsa>
          </View>
          <View style={estilos.saldoFila}>
            <View style={{ flex: 1 }}>
              <Text style={estilos.saldoEtiqueta}>Saldo disponible</Text>
              <Text
                style={estilos.saldoMonto}
                adjustsFontSizeToFit
                numberOfLines={1}
                accessibilityLabel={
                  showBalance
                    ? `Saldo ${parseFloat(userData?.saldo || 0).toFixed(2)} soles`
                    : "Saldo oculto"
                }
              >
                S/ {showBalance ? parseFloat(userData?.saldo || 0).toFixed(2) : "•••••"}
              </Text>
            </View>
            <BotonRedondo
              icono={showBalance ? "eye-off-outline" : "eye-outline"}
              etiqueta={showBalance ? "Ocultar saldo" : "Mostrar saldo"}
              onPress={toggleBalance}
            />
          </View>
        </ImageBackground>
      </Aparece>

      {errorCarga ? (
        <Aparece indice={1}>
          <Aviso
            icono="cloud-offline-outline"
            mensaje="No pudimos actualizar tus datos. Revisa tu conexión."
            accion="Reintentar"
            onAccion={onRefresh}
          />
        </Aparece>
      ) : null}

      {/* Accesos rápidos */}
      <Aparece indice={1}>
        <TituloSeccion titulo="Accesos rápidos" />
        <View style={estilos.filaAccesos}>
          <AccesoRapido icono="paper-plane-outline" titulo="Enviar" onPress={() => ir("Transfer")} />
          <AccesoRapido icono="qr-code-outline" titulo="Cobrar" onPress={() => ir("ReceiveMoney")} />
          <AccesoRapido icono="wallet-outline" titulo="Recargar" onPress={() => ir("Deposit")} />
          <AccesoRapido
            icono="flash-outline"
            titulo="Servicios"
            variante="acento"
            onPress={() => ir("Services")}
          />
        </View>
      </Aparece>

      {/* Promociones */}
      {promos.length > 0 ? (
        <Aparece indice={2}>
          <TituloSeccion titulo="Promociones para ti" accion="Ver todas" onAccion={() => ir("Promos")} />
          {promos.slice(0, 2).map((promo, i) => (
            <Pulsa
              key={promo.id_notificacion ?? i}
              accessibilityLabel={`Promoción: ${promo.titulo}`}
              onPress={() => ir("Promos")}
              style={estilos.promo}
            >
              <IconoMarca icono="gift-outline" variante="acento" />
              <View style={{ flex: 1, marginLeft: espacios.m }}>
                <Text style={estilos.promoTitulo}>{promo.titulo}</Text>
                <Text style={estilos.promoTexto} numberOfLines={2}>
                  {promo.mensaje}
                </Text>
              </View>
            </Pulsa>
          ))}
        </Aparece>
      ) : null}

      {/* Favoritos */}
      <Aparece indice={3}>
        <TituloSeccion titulo="Enviar a…" accion="Favoritos" onAccion={() => ir("Favorites")} />
        <Hoja>
          <View style={estilos.filaContactos}>
            <Pulsa accessibilityLabel="Nuevo envío" onPress={() => ir("Transfer")} style={estilos.contacto}>
              <View style={[estilos.circulo, { backgroundColor: colors.secondary }]}>
                <Ionicons name="add" size={24} color={colors.onSecondary} />
              </View>
              <Text style={estilos.nombreContacto}>Nuevo</Text>
            </Pulsa>
            {contacts.slice(0, 4).map((c, i) => (
              <Pulsa
                key={c.telefono ?? i}
                accessibilityLabel={`Enviar a ${c.alias}`}
                onPress={() => ir("Transfer", { phone: c.telefono })}
                style={estilos.contacto}
              >
                <View style={[estilos.circulo, { backgroundColor: getAvatarColor(c.alias || "") }]}>
                  <Text style={estilos.textoAvatar}>{getInitials(c.alias)}</Text>
                </View>
                <Text style={estilos.nombreContacto} numberOfLines={1}>
                  {c.alias}
                </Text>
              </Pulsa>
            ))}
          </View>
          {contacts.length === 0 ? (
            <Text style={estilos.notaVacia}>Todavía no tienes favoritos. Se guardan al enviar.</Text>
          ) : null}
        </Hoja>
      </Aparece>

      {/* Movimientos */}
      <Aparece indice={4}>
        <TituloSeccion titulo="Últimos movimientos" accion="Ver todos" onAccion={() => ir("Historial")} />
        {transactions.length === 0 ? (
          <Aviso imagen={vacios.historial} icono="receipt-outline" mensaje="Todavía no tienes movimientos." accion="Enviar dinero" onAccion={() => ir("Transfer")} />
        ) : (
          <Hoja relleno={espacios.s}>
            {transactions.slice(0, 5).map((tx, i) => {
              const ingreso = tx.direccion === "ingreso";
              const monto = parseFloat(tx.monto).toFixed(2);
              return (
                <Pulsa
                  key={tx.id_transaccion ?? i}
                  accessibilityLabel={`${tx.otro_usuario_nombre}, ${ingreso ? "recibiste" : "enviaste"} ${monto} soles`}
                  onPress={() => ir("TransactionDetail", { transaction: tx })}
                  style={[estilos.movimiento, i > 0 && estilos.separador]}
                >
                  <View style={[estilos.iconoMov, { backgroundColor: ingreso ? "#DCFCE7" : "#FEE2E2" }]}>
                    <Ionicons
                      name={ingreso ? "arrow-down" : "arrow-up"}
                      size={18}
                      color={ingreso ? colors.success : colors.error}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: espacios.m }}>
                    <Text style={estilos.movNombre} numberOfLines={1}>
                      {tx.otro_usuario_nombre}
                    </Text>
                    <Text style={estilos.movFecha}>
                      {tx.tipo} · {new Date(tx.fecha).toLocaleDateString("es-PE")}
                    </Text>
                  </View>
                  <Text style={[estilos.movMonto, { color: ingreso ? colors.success : colors.error }]}>
                    {ingreso ? "+" : "−"} S/ {monto}
                  </Text>
                </Pulsa>
              );
            })}
          </Hoja>
        )}
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.7)",
  },
  textoAvatar: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
  // Proporción de la imagen (1012 × 638); el contenido deja libres chip y marca.
  saldo: { aspectRatio: 1012 / 638, borderRadius: radios.tarjeta, padding: espacios.l, justifyContent: "space-between", paddingBottom: "17%" },
  saldoArriba: { flexDirection: "row", justifyContent: "flex-end" },
  saldoFila: { flexDirection: "row", alignItems: "center" },
  saldoEtiqueta: { color: "rgba(255,255,255,0.85)", fontSize: 14 },
  saldoMonto: { color: "#FFFFFF", fontSize: 32, fontWeight: "800", marginTop: 4 },
  botonQR: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: radios.pildora,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  textoQR: { color: colors.onSecondary, fontWeight: "800", fontSize: 15 },
  filaAccesos: { flexDirection: "row", gap: espacios.s },
  promo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: neutros.blanco,
    borderRadius: radios.boton,
    padding: espacios.l,
    marginBottom: espacios.s,
    borderLeftWidth: 4,
    borderLeftColor: colors.secondary,
  },
  promoTitulo: { fontSize: 15, fontWeight: "700", color: neutros.tinta },
  promoTexto: { fontSize: 13, color: neutros.gris, marginTop: 2 },
  filaContactos: { flexDirection: "row", justifyContent: "space-between" },
  contacto: { alignItems: "center", width: 60 },
  circulo: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  nombreContacto: { marginTop: 6, fontSize: 12, color: neutros.tinta, textAlign: "center" },
  notaVacia: { marginTop: espacios.m, fontSize: 13, color: neutros.gris, textAlign: "center" },
  movimiento: { flexDirection: "row", alignItems: "center", padding: espacios.m },
  separador: { borderTopWidth: 1, borderTopColor: neutros.linea },
  iconoMov: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  movNombre: { fontSize: 15, fontWeight: "700", color: neutros.tinta },
  movFecha: { fontSize: 12.5, color: neutros.gris, marginTop: 2, textTransform: "capitalize" },
  movMonto: { fontSize: 15, fontWeight: "800" },
});

export default PantallaInicio;
