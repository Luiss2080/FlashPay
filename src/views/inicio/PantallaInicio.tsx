import React, { useEffect, useState } from "react";
import { RefreshControl, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { getAvatarColor, getInitials } from "../../utils/avatarUtils";
import { hapticFeedback } from "../../utils/haptics";
import { saludo } from "../../utils/saludo";
import { Skeleton } from "../../components/common/Skeleton";
import { espacios } from "../../ui/tokens";
import { useDiseno } from "../../ui/responsive";
import { soles } from "../../utils/formato";
import { leerPreferencias } from "../../services/preferencias";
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
  ImagenFondo,
  ContadorAnimado,
  FilaMovimiento,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

const SOLAPE = 64;

/** Inicio: saludo, saldo, accesos rápidos, resumen del mes, favoritos y últimos movimientos. */
const PantallaInicio = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { tablet } = useDiseno();
  const [userData, setUserData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [sinLeer, setSinLeer] = useState(0);
  const [mesActual, setMesActual] = useState<{ gastos: number; ingresos: number } | null>(null);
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

        const response = await api.get("/api/home-data");
        if (response.data.status === "success") {
          const saldo = response.data.data.user.saldo;
          setUserData((prev: any) => ({ ...prev, saldo }));
          // Guarda el saldo al día para las demás pantallas (Enviar lo muestra).
          await AsyncStorage.setItem("userData", JSON.stringify({ ...user, saldo }));
          setTransactions(response.data.data.transactions || []);
          setNotifications(response.data.data.notifications || []);
          setContacts(response.data.data.contacts || []);
        }
        api
          .get("/api/stats?meses=1")
          .then((r) => r.data.status === "success" && setMesActual(r.data.meses?.[0] ?? null))
          .catch(() => undefined);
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

  // Al volver a Inicio: globo de la campana y preferencia de ocultar el saldo (del backend).
  useFocusEffect(
    React.useCallback(() => {
      api
        .get("/api/notifications/unread-count")
        .then((r) => setSinLeer(Number(r.data.sin_leer) || 0))
        .catch(() => undefined);
      leerPreferencias().then((p) => {
        if (p) setShowBalance(!p.ocultar_saldo);
      });
    }, []),
  );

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
  const saldo = parseFloat(userData?.saldo || 0) || 0;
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
          className="h-[46px] w-[46px] items-center justify-center rounded-full border-2 border-white/70"
          style={{ backgroundColor: getAvatarColor(userData?.nombre || "FlashPay") }}
        >
          <Text className="text-base font-extrabold text-white">{getInitials(userData?.nombre || "")}</Text>
        </Pulsa>
      }
      acciones={
        <BotonRedondo icono="notifications-outline" etiqueta="Notificaciones" contador={sinLeer} onPress={() => ir("Notifications")} />
      }
    />
  );

  if (loading && !refreshing) {
    return (
      <Pantalla encabezado={encabezado} solape={SOLAPE} conBarraInferior>
        <Skeleton height={tablet ? 260 : 200} className="rounded-tarjeta" />
        <View className="flex-row gap-2">
          {[0, 1, 2, 3].map((n) => (
            <Skeleton key={n} height={96} className="flex-1 rounded-boton" width="23%" />
          ))}
        </View>
        <Skeleton height={90} className="rounded-tarjeta" />
        <Skeleton height={70} className="rounded-boton" />
        <Skeleton height={70} className="rounded-boton" />
      </Pantalla>
    );
  }

  const tarjetaSaldo = (
    // Tarjeta FlashPay (imagen): chip arriba a la izquierda, marca abajo a la derecha.
    // Proporción de la imagen (1012 × 638); el contenido deja libres chip y marca.
    <View className="justify-between overflow-hidden rounded-tarjeta p-4" style={{ aspectRatio: 1012 / 638, paddingBottom: "17%" }}>
      <ImagenFondo source={tarjetas.flashpay} resizeMode="stretch" accessibilityIgnoresInvertColors />
      <View className="flex-row justify-end">
        <Pulsa
          accessibilityLabel="Pagar con QR"
          onPress={() => {
            hapticFeedback.medium();
            navigation.navigate("QR");
          }}
          className="min-h-[44px] flex-row items-center gap-2 rounded-pildora bg-ambar px-4 py-2"
        >
          <Ionicons name="qr-code" size={18} color={colors.onSecondary} />
          <Text className="text-[15px] font-extrabold text-sobreAmbar">Pagar con QR</Text>
        </Pulsa>
      </View>
      <View className="flex-row items-center">
        <View className="flex-1">
          <Text className="text-[14px] text-white/85">Saldo disponible</Text>
          {showBalance ? (
            <ContadorAnimado
              valor={saldo}
              formato={(n) => `S/ ${n.toFixed(2)}`}
              className="mt-1 text-[32px] font-extrabold text-white"
              adjustsFontSizeToFit
              numberOfLines={1}
            />
          ) : (
            <Text className="mt-1 text-[32px] font-extrabold text-white" accessibilityLabel="Saldo oculto" numberOfLines={1}>
              S/ •••••
            </Text>
          )}
        </View>
        <BotonRedondo
          icono={showBalance ? "eye-off-outline" : "eye-outline"}
          etiqueta={showBalance ? "Ocultar saldo" : "Mostrar saldo"}
          onPress={toggleBalance}
        />
      </View>
    </View>
  );

  const accesos = (
    <View>
      <TituloSeccion titulo="Accesos rápidos" />
      <View className={tablet ? "flex-row flex-wrap gap-3" : "flex-row gap-2"}>
        {[
          { icono: "paper-plane-outline" as const, titulo: "Enviar", ruta: "Transfer" },
          { icono: "qr-code-outline" as const, titulo: "Cobrar", ruta: "ReceiveMoney" },
          { icono: "wallet-outline" as const, titulo: "Recargar", ruta: "Deposit" },
          { icono: "flash-outline" as const, titulo: "Servicios", ruta: "Services", acento: true },
        ].map((a) => (
          <AccesoRapido
            key={a.ruta}
            icono={a.icono}
            titulo={a.titulo}
            variante={a.acento ? "acento" : undefined}
            className={tablet ? "w-[47%] grow" : "flex-1"}
            onPress={() => ir(a.ruta)}
          />
        ))}
      </View>
    </View>
  );

  return (
    <Pantalla
      encabezado={encabezado}
      solape={SOLAPE}
      conBarraInferior
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={paleta.marca} />}
    >
      {tablet ? (
        <Aparece>
          <View className="flex-row items-start gap-5">
            <View className="flex-1">{tarjetaSaldo}</View>
            {/* La tarjeta sube sobre la cabecera; los accesos empiezan debajo de ella. */}
            <View className="flex-1 pt-[72px]">{accesos}</View>
          </View>
        </Aparece>
      ) : (
        <>
          <Aparece>{tarjetaSaldo}</Aparece>
          <Aparece indice={1}>{accesos}</Aparece>
        </>
      )}

      {errorCarga ? (
        <Aparece indice={1}>
          <Aviso icono="cloud-offline-outline" mensaje="No pudimos actualizar tus datos. Revisa tu conexión." accion="Reintentar" onAccion={onRefresh} />
        </Aparece>
      ) : null}

      {/* Resumen del mes: lleva a Estadísticas */}
      {mesActual ? (
        <Aparece indice={2}>
          <Pulsa accessibilityLabel="Ver estadísticas de tus gastos" onPress={() => ir("Estadisticas")} className="flex-row items-center rounded-tarjeta bg-superficie p-4 shadow-suave">
            <IconoMarca icono="pie-chart-outline" tamano={44} />
            <View className="ml-3 flex-1">
              <Text className="text-[13px] text-gris">Gastaste este mes</Text>
              <ContadorAnimado valor={mesActual.gastos} className="text-[20px] font-extrabold text-tinta" />
              <Text className="text-[12.5px] text-exito">Ingresos: {soles(mesActual.ingresos)}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Text className="text-[14px] font-bold text-marca">Estadísticas</Text>
              <Ionicons name="chevron-forward" size={18} color={paleta.marca} />
            </View>
          </Pulsa>
        </Aparece>
      ) : null}

      {/* Promociones */}
      {promos.length > 0 ? (
        <Aparece indice={3}>
          <TituloSeccion titulo="Promociones para ti" accion="Ver todas" onAccion={() => ir("Promos")} />
          <View className={tablet ? "flex-row gap-3" : ""}>
            {promos.slice(0, 2).map((promo, i) => (
              <Pulsa
                key={promo.id_notificacion ?? i}
                accessibilityLabel={`Promoción: ${promo.titulo}`}
                onPress={() => ir("Promos")}
                className={`mb-2 flex-row items-center rounded-boton border-l-4 border-ambar bg-superficie p-4 ${tablet ? "flex-1" : ""}`}
              >
                <IconoMarca icono="gift-outline" variante="acento" />
                <View className="ml-3 flex-1">
                  <Text className="text-[15px] font-bold text-tinta">{promo.titulo}</Text>
                  <Text className="mt-0.5 text-[13px] text-gris" numberOfLines={2}>
                    {promo.mensaje}
                  </Text>
                </View>
              </Pulsa>
            ))}
          </View>
        </Aparece>
      ) : null}

      {/* Favoritos */}
      <Aparece indice={4}>
        <TituloSeccion titulo="Enviar a…" accion="Favoritos" onAccion={() => ir("Favorites")} />
        <Hoja>
          <View className={`flex-row ${tablet ? "gap-6" : "justify-between"}`}>
            <Pulsa accessibilityLabel="Nuevo envío" onPress={() => ir("Transfer")} className="w-[60px] items-center">
              <View className="h-12 w-12 items-center justify-center rounded-full bg-ambar">
                <Ionicons name="add" size={24} color={colors.onSecondary} />
              </View>
              <Text className="mt-1.5 text-center text-[12px] text-tinta">Nuevo</Text>
            </Pulsa>
            {contacts.slice(0, tablet ? 8 : 4).map((c, i) => (
              <Pulsa
                key={c.telefono ?? i}
                accessibilityLabel={`Enviar a ${c.alias}`}
                onPress={() => ir("Transfer", { phone: c.telefono })}
                className="w-[60px] items-center"
              >
                <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: getAvatarColor(c.alias || "") }}>
                  <Text className="text-base font-extrabold text-white">{getInitials(c.alias)}</Text>
                </View>
                <Text className="mt-1.5 text-center text-[12px] text-tinta" numberOfLines={1}>
                  {c.alias}
                </Text>
              </Pulsa>
            ))}
          </View>
          {contacts.length === 0 ? (
            <Text className="mt-3 text-center text-[13px] text-gris">Todavía no tienes favoritos. Se guardan al enviar.</Text>
          ) : null}
        </Hoja>
      </Aparece>

      {/* Movimientos */}
      <Aparece indice={5}>
        <TituloSeccion titulo="Últimos movimientos" accion="Ver todos" onAccion={() => ir("Historial")} />
        {transactions.length === 0 ? (
          <Aviso imagen={vacios.historial} icono="receipt-outline" mensaje="Todavía no tienes movimientos." accion="Enviar dinero" onAccion={() => ir("Transfer")} />
        ) : (
          <Hoja relleno={espacios.s}>
            {transactions.slice(0, 5).map((tx, i) => (
              <Aparece key={tx.id_transaccion ?? i} indice={i}>
                <FilaMovimiento movimiento={tx} separador={i > 0} onPress={() => ir("TransactionDetail", { transaction: tx })} />
              </Aparece>
            ))}
          </Hoja>
        )}
      </Aparece>
    </Pantalla>
  );
};

export default PantallaInicio;
