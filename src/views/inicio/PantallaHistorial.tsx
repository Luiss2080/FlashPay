import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshControl, Share, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";

import api from "../../services/api";
import { hapticFeedback } from "../../utils/haptics";
import { agruparPorFecha, fechaHora, soles } from "../../utils/formato";
import { vacios } from "../../ui/imagenes";
import { espacios } from "../../ui/tokens";
import { useDiseno } from "../../ui/responsive";
import {
  Aparece,
  Aviso,
  BotonRedondo,
  Buscador,
  CargandoLista,
  Chips,
  ContadorAnimado,
  EncabezadoApp,
  FilaMovimiento,
  Hoja,
  Pantalla,
  Pulsa,
  useDialogos,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

const POR_PAGINA = 40;

type Filtro = "all" | "ingreso" | "egreso";

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: "all", texto: "Todos" },
  { valor: "ingreso", texto: "Ingresos" },
  { valor: "egreso", texto: "Egresos" },
];

type Tipo = "todos" | "transferencia" | "pago" | "recarga" | "servicio" | "ingreso";
const TIPOS: { valor: Tipo; texto: string }[] = [
  { valor: "todos", texto: "Cualquier tipo" },
  { valor: "transferencia", texto: "Envíos" },
  { valor: "pago", texto: "Pagos QR" },
  { valor: "servicio", texto: "Servicios" },
  { valor: "recarga", texto: "Recargas" },
  { valor: "ingreso", texto: "Depósitos" },
];

type Orden = "recientes" | "antiguos" | "mayor" | "menor";
const ORDENES: { valor: Orden; texto: string; icono: "arrow-down-outline" | "arrow-up-outline" | "trending-up-outline" | "trending-down-outline" }[] = [
  { valor: "recientes", texto: "Más recientes primero", icono: "arrow-down-outline" },
  { valor: "antiguos", texto: "Más antiguos primero", icono: "arrow-up-outline" },
  { valor: "mayor", texto: "Mayor monto primero", icono: "trending-up-outline" },
  { valor: "menor", texto: "Menor monto primero", icono: "trending-down-outline" },
];

/** Historial: todos los movimientos con búsqueda, filtros y totales. */
const PantallaHistorial = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { opciones } = useDialogos();
  const [movimientos, setMovimientos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>("all");
  const [busqueda, setBusqueda] = useState("");
  const [tipo, setTipo] = useState<Tipo>("todos");
  const [orden, setOrden] = useState<Orden>("recientes");
  /** Se pintan de a POR_PAGINA filas para que la lista larga no trabe la pantalla. */
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const { tablet } = useDiseno();

  const cargar = useCallback(async () => {
    setError(false);
    try {
      // Historial completo (Inicio solo trae los 5 últimos).
      const respuesta = await api.get("/api/transactions?limite=300");
      if (respuesta.data.status === "success") {
        setMovimientos(respuesta.data.transactions || []);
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
    const lista = movimientos.filter(
      (t) =>
        (filtro === "all" || t.direccion === filtro) &&
        (tipo === "todos" || t.tipo === tipo) &&
        (!q ||
          (t.otro_usuario_nombre || "FlashPay").toLowerCase().includes(q) ||
          String(t.descripcion || "").toLowerCase().includes(q) ||
          String(t.tipo || "").toLowerCase().includes(q)),
    );
    const monto = (t: any) => parseFloat(t.monto) || 0;
    const fecha = (t: any) => new Date(t.fecha).getTime() || 0;
    const comparar: Record<Orden, (a: any, b: any) => number> = {
      recientes: (a, b) => fecha(b) - fecha(a),
      antiguos: (a, b) => fecha(a) - fecha(b),
      mayor: (a, b) => monto(b) - monto(a),
      menor: (a, b) => monto(a) - monto(b),
    };
    return [...lista].sort(comparar[orden]);
  }, [movimientos, filtro, tipo, orden, busqueda]);

  useEffect(() => setVisibles(POR_PAGINA), [filtro, tipo, orden, busqueda]);

  // Agrupado por fecha solo cuando el orden es por fecha.
  const grupos = useMemo(() => {
    const pagina = filtrados.slice(0, visibles);
    return orden === "recientes" || orden === "antiguos"
      ? agruparPorFecha(pagina, (t) => t.fecha)
      : [{ titulo: ORDENES.find((o) => o.valor === orden)!.texto, items: pagina }];
  }, [filtrados, orden, visibles]);
  const faltan = Math.max(0, filtrados.length - visibles);

  const elegirOrden = () => {
    hapticFeedback.selection();
    opciones("Ordenar movimientos", [
      ...ORDENES.map((o) => ({ icono: o.icono, texto: o.texto, activa: o.valor === orden, onPress: () => setOrden(o.valor) })),
      { icono: "share-social-outline" as const, texto: "Compartir este resumen", onPress: compartirResumen },
    ]);
  };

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

  const compartirResumen = async () => {
    await Share.share({
      title: "Resumen de movimientos FlashPay",
      message: [
        "Resumen de movimientos · FlashPay",
        `Movimientos: ${filtrados.length}`,
        `Ingresos: ${soles(totales.ingresos)}`,
        `Egresos: ${soles(totales.egresos)}`,
        "",
        ...filtrados.slice(0, 20).map(
          (t) => `${fechaHora(t.fecha)} · ${t.otro_usuario_nombre || "FlashPay"} · ${t.direccion === "ingreso" ? "+" : "-"}${soles(t.monto)}`,
        ),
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
      {
        icono: "chatbubble-ellipses-outline",
        texto: "Reportar un problema",
        detalle: "Abre un reclamo con este movimiento",
        onPress: () => navigation.navigate("SupportTicket", { transaction: t, categoria: "reclamo" }),
      },
    ]);
  };

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          titulo="Movimientos"
          subtitulo="Todo lo que enviaste y recibiste"
          acciones={
            <>
              <BotonRedondo icono="pie-chart-outline" etiqueta="Ver estadísticas" onPress={() => navigation.navigate("Estadisticas")} />
              <BotonRedondo icono="swap-vertical-outline" etiqueta="Ordenar" onPress={elegirOrden} />
            </>
          }
        />
      }
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={paleta.marca} />}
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
        <View className="h-2" />
        <Chips
          opciones={TIPOS}
          valor={tipo}
          onCambiar={(t) => {
            hapticFeedback.selection();
            setTipo(t);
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
              setTipo("todos");
            }
          }}
        />
      ) : (
        <>
          <Aparece indice={2}>
            <View className="flex-row gap-3">
              <Hoja className="flex-1">
                <Text className="text-[13px] text-gris">Ingresos</Text>
                <ContadorAnimado valor={totales.ingresos} className="mt-1 text-lg font-extrabold text-exito" numberOfLines={1} adjustsFontSizeToFit />
              </Hoja>
              <Hoja className="flex-1">
                <Text className="text-[13px] text-gris">Egresos</Text>
                <ContadorAnimado valor={totales.egresos} className="mt-1 text-lg font-extrabold text-peligro" numberOfLines={1} adjustsFontSizeToFit />
              </Hoja>
              {tablet ? (
                <Hoja className="flex-1">
                  <Text className="text-[13px] text-gris">Movimientos</Text>
                  <Text className="mt-1 text-lg font-extrabold text-tinta">{filtrados.length}</Text>
                </Hoja>
              ) : null}
            </View>
          </Aparece>
          <View className={tablet ? "flex-row flex-wrap gap-5" : "gap-5"}>
            {grupos.map((g, gi) => (
              <Aparece key={g.titulo} indice={3 + gi} style={tablet && grupos.length > 1 ? { width: "48%", flexGrow: 1 } : undefined}>
                <Text className="mb-2 ml-1 text-[13px] font-bold uppercase tracking-wide text-gris">
                  {g.titulo} · {g.items.length}
                </Text>
                <Hoja relleno={espacios.s}>
                  {g.items.map((t, i) => (
                    <FilaMovimiento key={t.id_transaccion ?? i} movimiento={t} separador={i > 0} onPress={() => abrirOpciones(t)} />
                  ))}
                </Hoja>
              </Aparece>
            ))}
          </View>
          {faltan > 0 ? (
            <Pulsa
              accessibilityLabel={`Mostrar ${Math.min(faltan, POR_PAGINA)} movimientos más`}
              onPress={() => setVisibles((v) => v + POR_PAGINA)}
              className="min-h-[48px] flex-row items-center justify-center gap-2 self-center rounded-pildora bg-marca-suave px-6"
            >
              <Text className="text-[14.5px] font-bold text-marca">
                Mostrar {Math.min(faltan, POR_PAGINA)} más ({faltan} restantes)
              </Text>
            </Pulsa>
          ) : null}
        </>
      )}
    </Pantalla>
  );
};

export default PantallaHistorial;
