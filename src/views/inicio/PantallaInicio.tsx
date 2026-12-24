import React, { useEffect, useState } from "react";
import { RefreshControl, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import api from "../../services/api";
import { getAvatarColor, getInitials } from "../../utils/avatarUtils";
import { hapticFeedback } from "../../utils/haptics";
import { saludo } from "../../utils/saludo";
import { Skeleton } from "../../components/common/Skeleton";
import { espacios } from "../../ui/tokens";
import { useDiseno } from "../../ui/responsive";
import { leerPreferencias } from "../../services/preferencias";
import { cabeceras, vacios } from "../../ui/imagenes";
import {
  AccesoRapido,
  Aparece,
  Aviso,
  BotonRedondo,
  EncabezadoApp,
  Hoja,
  Pantalla,
  Pulsa,
  TituloSeccion,
  FilaMovimiento,
} from "../../components/ui";
import { useTema } from "../../ui/tema";
import { FavoritosInicio, PromosInicio, ResumenMes, TarjetaSaldo } from "./componentes/SeccionesInicio";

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
    } catch {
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
    <TarjetaSaldo
      saldo={saldo}
      mostrar={showBalance}
      onAlternar={toggleBalance}
      onPagarQR={() => {
        hapticFeedback.medium();
        navigation.navigate("QR");
      }}
    />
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
          <ResumenMes mes={mesActual} onPress={() => ir("Estadisticas")} />
        </Aparece>
      ) : null}

      {/* Promociones */}
      {promos.length > 0 ? (
        <Aparece indice={3}>
          <TituloSeccion titulo="Promociones para ti" accion="Ver todas" onAccion={() => ir("Promos")} />
          <PromosInicio promos={promos} tablet={tablet} onPress={() => ir("Promos")} />
        </Aparece>
      ) : null}

      {/* Favoritos */}
      <Aparece indice={4}>
        <TituloSeccion titulo="Enviar a…" accion="Favoritos" onAccion={() => ir("Favorites")} />
        <FavoritosInicio contactos={contacts} tablet={tablet} onNuevo={() => ir("Transfer")} onEnviar={(phone) => ir("Transfer", { phone })} />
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
