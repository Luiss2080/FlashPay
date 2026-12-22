import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshControl, Share, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { fechaHora, soles } from "../../utils/formato";
import { vacios } from "../../ui/imagenes";
import { espacios, neutros } from "../../ui/tokens";
import {
  Aparece,
  Aviso,
  Buscador,
  CargandoLista,
  Chips,
  EncabezadoApp,
  FilaMovimiento,
  Hoja,
  Pantalla,
  useDialogos,
} from "../../components/ui";

type Filtro = "all" | "ingreso" | "egreso";

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: "all", texto: "Todos" },
  { valor: "ingreso", texto: "Ingresos" },
  { valor: "egreso", texto: "Egresos" },
];

/** Historial: todos los movimientos con búsqueda, filtros y totales. */
const PantallaHistorial = () => {
  const navigation = useNavigation<any>();
  const { opciones } = useDialogos();
  const [movimientos, setMovimientos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>("all");
  const [busqueda, setBusqueda] = useState("");

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const guardado = await AsyncStorage.getItem("userData");
      if (!guardado) return;
      const usuario = JSON.parse(guardado);
      const respuesta = await api.get(`/api/home-data?id_usuario=${usuario.id_usuario}`);
      if (respuesta.data.status === "success") {
        setMovimientos(respuesta.data.data.transactions || []);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const refrescar = () => {
    hapticFeedback.light();
    setRefrescando(true);
    cargar();
  };

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return movimientos.filter(
      (t) =>
        (filtro === "all" || t.direccion === filtro) &&
        (!q ||
          (t.otro_usuario_nombre || "FlashPay").toLowerCase().includes(q) ||
          String(t.tipo || "").toLowerCase().includes(q)),
    );
  }, [movimientos, filtro, busqueda]);

  const totales = useMemo(() => {
    let ingresos = 0;
    let egresos = 0;
    for (const t of filtrados) {
      const n = parseFloat(t.monto) || 0;
      if (t.direccion === "ingreso") ingresos += n;
      else egresos += n;
    }
    return { ingresos, egresos };
  }, [filtrados]);

  const compartir = async (t: any) => {
    const egreso = t.direccion === "egreso";
    const otro = t.otro_usuario_nombre || "FlashPay";
    await Share.share({
      title: "Constancia FlashPay",
      message: [
        "Constancia de operación · FlashPay",
        `Origen: ${egreso ? "Tú" : otro}`,
        `Destino: ${egreso ? otro : "Tú"}`,
        `Monto: ${soles(t.monto)}`,
        `Fecha: ${fechaHora(t.fecha)}`,
        `N.º de operación: ${t.id_transaccion}`,
      ].join("\n"),
    }).catch(() => undefined);
  };

  const abrirOpciones = (t: any) => {
    hapticFeedback.selection();
    opciones(t.otro_usuario_nombre || "Movimiento", [
      {
        icono: "document-text-outline",
        texto: "Ver detalle",
        onPress: () => navigation.navigate("TransactionDetail", { transaction: t }),
      },
      { icono: "share-social-outline", texto: "Compartir constancia", onPress: () => compartir(t) },
    ]);
  };

  return (
    <Pantalla
      conBarraInferior
      encabezado={<EncabezadoApp titulo="Movimientos" subtitulo="Todo lo que enviaste y recibiste" />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colors.primary} />}
    >
      <Aparece>
        <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre o tipo" />
      </Aparece>
      <Aparece indice={1}>
        <Chips
          opciones={FILTROS}
          valor={filtro}
          onCambiar={(f) => {
            hapticFeedback.selection();
            setFiltro(f);
          }}
        />
      </Aparece>

      {cargando ? (
        <CargandoLista />
      ) : error ? (
        <Aviso
          icono="cloud-offline-outline"
          mensaje="No pudimos cargar tus movimientos. Revisa tu conexión."
          accion="Reintentar"
          onAccion={() => {
            setCargando(true);
            cargar();
          }}
        />
      ) : filtrados.length === 0 ? (
        <Aviso
          imagen={movimientos.length === 0 ? vacios.historial : undefined}
          icono="receipt-outline"
          mensaje={
            movimientos.length === 0
              ? "Todavía no tienes movimientos."
              : "Ningún movimiento coincide con la búsqueda."
          }
          accion={movimientos.length === 0 ? "Enviar dinero" : "Quitar filtros"}
          onAccion={() => {
            if (movimientos.length === 0) navigation.navigate("Transfer");
            else {
              setBusqueda("");
              setFiltro("all");
            }
          }}
        />
      ) : (
        <>
          <Aparece indice={2}>
            <View style={estilos.totales}>
              <Hoja style={estilos.total}>
                <Text style={estilos.totalEtiqueta}>Ingresos</Text>
                <Text style={[estilos.totalMonto, { color: colors.success }]}>{soles(totales.ingresos)}</Text>
              </Hoja>
              <Hoja style={estilos.total}>
                <Text style={estilos.totalEtiqueta}>Egresos</Text>
                <Text style={[estilos.totalMonto, { color: colors.error }]}>{soles(totales.egresos)}</Text>
              </Hoja>
            </View>
          </Aparece>
          <Aparece indice={3}>
            <Hoja relleno={espacios.s}>
              {filtrados.map((t, i) => (
                <FilaMovimiento
                  key={t.id_transaccion ?? i}
                  movimiento={t}
                  separador={i > 0}
                  onPress={() => abrirOpciones(t)}
                />
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  totales: { flexDirection: "row", gap: espacios.m },
  total: { flex: 1 },
  totalEtiqueta: { fontSize: 13, color: neutros.gris },
  totalMonto: { fontSize: 18, fontWeight: "800", marginTop: 4 },
});

export default PantallaHistorial;
