import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, RefreshControl, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { agruparPorFecha, fechaHora } from "../../utils/formato";
import { espacios } from "../../ui/tokens";
import { vacios } from "../../ui/imagenes";
import {
  Aparece,
  Aviso,
  BotonRedondo,
  CargandoLista,
  Chips,
  EncabezadoApp,
  FilaDeslizable,
  Hoja,
  Pantalla,
  useDialogos,
} from "../../components/ui";
import { useTema } from "../../ui/tema";
import type { ColorTema } from "../../ui/paletas";

type Icono = keyof typeof Ionicons.glyphMap;

const ESTILO_TIPO: Record<string, { icono: Icono; fondo: string; color: ColorTema }> = {
  promo: { icono: "pricetag-outline", fondo: "bg-ambar-suave", color: "ambar-oscuro" },
  seguridad: { icono: "shield-checkmark-outline", fondo: "bg-exito-suave", color: "exito" },
  transaccion: { icono: "swap-horizontal-outline", fondo: "bg-marca-suave", color: "marca" },
};
const POR_DEFECTO = { icono: "notifications-outline" as Icono, fondo: "bg-marca-suave", color: "marca" as ColorTema };

type Filtro = "todas" | "nuevas" | "promo" | "seguridad";
const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: "todas", texto: "Todas" },
  { valor: "nuevas", texto: "No leídas" },
  { valor: "promo", texto: "Promociones" },
  { valor: "seguridad", texto: "Seguridad" },
];

/** Tiempo para deshacer antes de borrar de verdad en el backend. */
const ESPERA_BORRADO = 4500;

/**
 * Avisos de la cuenta: filtros, agrupados por fecha, tocar para leer, deslizar para
 * eliminar con «Deshacer», marcar todas como leídas y más opciones en una hoja.
 */
const PantallaNotificaciones = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { opciones, toast } = useDialogos();
  const [lista, setLista] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const pendientes = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = await api.get("/api/notifications");
      if (r.data.status === "success") {
        // Las que esperan borrarse siguen ocultas aunque se refresque.
        setLista((r.data.notifications || []).filter((n: any) => !pendientes.current.has(n.id_notificacion)));
      } else setError(true);
    } catch {
      setError(true);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    const mapa = pendientes.current;
    // Si se sale de la pantalla, los borrados pendientes se hacen enseguida.
    return () => {
      mapa.forEach((t, id) => {
        clearTimeout(t);
        api.delete(`/api/notifications/${id}`).catch(() => undefined);
      });
      mapa.clear();
    };
  }, [cargar]);

  const nuevas = lista.filter((n) => !Number(n.leido)).length;
  const visibles = useMemo(
    () =>
      lista.filter((n) =>
        filtro === "todas" ? true : filtro === "nuevas" ? !Number(n.leido) : String(n.tipo) === filtro,
      ),
    [lista, filtro],
  );
  const grupos = useMemo(() => agruparPorFecha(visibles, (n) => n.fecha), [visibles]);

  const marcar = (n: any, leido: boolean) => {
    setLista((l) => l.map((x) => (x.id_notificacion === n.id_notificacion ? { ...x, leido: leido ? 1 : 0 } : x)));
    api.post(`/api/notifications/${n.id_notificacion}/read`, { leido }).catch(() => undefined);
  };

  const marcarTodas = async () => {
    if (!nuevas) return;
    hapticFeedback.success();
    const antes = lista;
    setLista((l) => l.map((x) => ({ ...x, leido: 1 })));
    try {
      await api.post("/api/notifications/read-all");
      toast({ mensaje: `Marcaste ${nuevas} como ${nuevas === 1 ? "leída" : "leídas"}`, icono: "checkmark-done" });
    } catch {
      setLista(antes);
      toast({ mensaje: "No pudimos marcarlas. Revisa tu conexión.", icono: "cloud-offline-outline" });
    }
  };

  const eliminar = (n: any) => {
    hapticFeedback.warning();
    const id = n.id_notificacion;
    const indice = lista.findIndex((x) => x.id_notificacion === id);
    setLista((l) => l.filter((x) => x.id_notificacion !== id));
    const t = setTimeout(() => {
      pendientes.current.delete(id);
      api.delete(`/api/notifications/${id}`).catch(() => undefined);
    }, ESPERA_BORRADO);
    pendientes.current.set(id, t);
    toast({
      mensaje: "Notificación eliminada",
      icono: "trash-outline",
      duracion: ESPERA_BORRADO,
      accion: {
        texto: "Deshacer",
        onPress: () => {
          clearTimeout(t);
          pendientes.current.delete(id);
          setLista((l) => {
            const copia = [...l];
            copia.splice(Math.min(indice, copia.length), 0, n);
            return copia;
          });
        },
      },
    });
  };

  const abrir = (n: any) => {
    hapticFeedback.selection();
    if (!Number(n.leido)) marcar(n, true);
    if (n.tipo === "promo") navigation.navigate("Home", { screen: "Promos" });
  };

  const masOpciones = (n: any) => {
    hapticFeedback.selection();
    const leida = !!Number(n.leido);
    opciones(n.titulo, [
      {
        icono: leida ? "mail-unread-outline" : "mail-open-outline",
        texto: leida ? "Marcar como no leída" : "Marcar como leída",
        onPress: () => marcar(n, !leida),
      },
      ...(n.tipo === "promo"
        ? [{ icono: "pricetag-outline" as Icono, texto: "Ver promociones", onPress: () => navigation.navigate("Home", { screen: "Promos" }) }]
        : []),
      { icono: "options-outline", texto: "Elegir qué avisos recibir", onPress: () => navigation.navigate("Preferencias") },
      { icono: "trash-outline", texto: "Eliminar", peligro: true, onPress: () => eliminar(n) },
    ]);
  };

  let indiceAnimacion = 0;

  return (
    <Pantalla
      angosta
      encabezado={
        <EncabezadoApp
          titulo="Notificaciones"
          subtitulo={nuevas ? `${nuevas} ${nuevas === 1 ? "nueva" : "nuevas"}` : "Estás al día"}
          onAtras={() => navigation.goBack()}
          acciones={
            <>
              {nuevas ? <BotonRedondo icono="checkmark-done-outline" etiqueta="Marcar todas como leídas" onPress={marcarTodas} /> : null}
              <BotonRedondo icono="options-outline" etiqueta="Elegir qué avisos recibir" onPress={() => navigation.navigate("Preferencias")} />
            </>
          }
        />
      }
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={paleta.marca} />}
    >
      <Aparece>
        <Chips opciones={FILTROS} valor={filtro} onCambiar={(f) => { hapticFeedback.selection(); setFiltro(f); }} />
      </Aparece>
      {cargando ? (
        <CargandoLista filas={5} />
      ) : error ? (
        <Aviso icono="cloud-offline-outline" mensaje="No pudimos cargar tus notificaciones." accion="Reintentar" onAccion={() => { setCargando(true); cargar(); }} />
      ) : lista.length === 0 ? (
        <Aviso imagen={vacios.notificaciones} icono="notifications-off-outline" mensaje="No tienes notificaciones por ahora." />
      ) : visibles.length === 0 ? (
        <Aviso icono="filter-outline" mensaje="No hay notificaciones con este filtro." accion="Ver todas" onAccion={() => setFiltro("todas")} />
      ) : (
        <>
          {grupos.map((g) => (
            <View key={g.titulo}>
              <Text className="mb-2 ml-1 text-[13px] font-bold uppercase tracking-wide text-gris">{g.titulo}</Text>
              <Hoja relleno={0} className="overflow-hidden">
                {g.items.map((n, i) => {
                  const e = ESTILO_TIPO[String(n.tipo)] || POR_DEFECTO;
                  const nueva = !Number(n.leido);
                  return (
                    <Aparece key={n.id_notificacion ?? i} indice={indiceAnimacion++}>
                      <FilaDeslizable accion={{ texto: "Eliminar", icono: "trash-outline", fondo: "bg-peligro-fijo", onPress: () => eliminar(n) }}>
                        <View className={`flex-row items-start p-3 ${i > 0 ? "border-t border-linea" : ""} ${nueva ? "bg-marca-tinte" : "bg-superficie"}`}>
                          <Pressable
                            onPress={() => abrir(n)}
                            onLongPress={() => masOpciones(n)}
                            accessibilityRole="button"
                            accessibilityLabel={`${nueva ? "Nueva. " : ""}${n.titulo}. ${n.mensaje}`}
                            accessibilityHint="Mantén presionado para más opciones"
                            className="flex-1 flex-row items-start"
                          >
                            <View className={`h-11 w-11 items-center justify-center rounded-icono ${e.fondo}`}>
                              <Ionicons name={e.icono} size={22} color={paleta[e.color]} />
                            </View>
                            <View className="ml-3 flex-1">
                              <Text className={`text-[15px] text-tinta ${nueva ? "font-extrabold" : "font-bold"}`}>{n.titulo}</Text>
                              <Text className="mt-0.5 text-[14px] leading-[19px] text-gris">{n.mensaje}</Text>
                              <Text className="mt-1.5 text-[12px] text-gris">{fechaHora(n.fecha)}</Text>
                            </View>
                          </Pressable>
                          <View className="ml-1 items-center gap-2">
                            {nueva ? <View className="mt-1.5 h-2.5 w-2.5 rounded-full bg-ambar" accessibilityLabel="Nueva" /> : null}
                            <Pressable
                              hitSlop={10}
                              accessibilityRole="button"
                              accessibilityLabel={`Más opciones de ${n.titulo}`}
                              onPress={() => masOpciones(n)}
                              className="h-8 w-8 items-center justify-center rounded-full"
                            >
                              <Ionicons name="ellipsis-vertical" size={18} color={paleta.gris} />
                            </Pressable>
                          </View>
                        </View>
                      </FilaDeslizable>
                    </Aparece>
                  );
                })}
              </Hoja>
            </View>
          ))}
          <Text className="text-center text-[12.5px] text-gris" style={{ marginTop: -espacios.s }}>
            Desliza una notificación a la izquierda para eliminarla.
          </Text>
        </>
      )}
    </Pantalla>
  );
};

export default PantallaNotificaciones;
