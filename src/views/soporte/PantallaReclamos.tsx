import React, { useCallback, useMemo, useState } from "react";
import { Image, RefreshControl, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { fechaCorta } from "../../utils/formato";
import { vacios } from "../../ui/imagenes";
import { useDiseno } from "../../ui/responsive";
import { Aparece, Aviso, BotonRedondo, CargandoLista, Chips, EncabezadoApp, Pantalla, Pulsa } from "../../components/ui";
import { CATEGORIA_TEXTO, ESTADOS } from "./estadosReclamo";
import { useTema } from "../../ui/tema";

type Filtro = "todos" | "abiertos" | "cerrado";
const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: "todos", texto: "Todos" },
  { valor: "abiertos", texto: "En curso" },
  { valor: "cerrado", texto: "Resueltos" },
];

/** Mis reclamos y consultas a soporte, con su estado; en tablet, en grilla de 2 columnas. */
const PantallaReclamos = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { tablet } = useDiseno();
  const [lista, setLista] = useState<any[]>([]);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = await api.get("/api/support");
      if (r.data.status === "success") setLista(r.data.tickets || []);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const visibles = useMemo(
    () => lista.filter((t) => (filtro === "todos" ? true : filtro === "cerrado" ? t.estado === "cerrado" : t.estado !== "cerrado")),
    [lista, filtro],
  );
  const enCurso = lista.filter((t) => t.estado !== "cerrado").length;

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Mis reclamos y consultas"
          subtitulo={enCurso ? `${enCurso} en curso` : "Sin casos pendientes"}
          onAtras={() => navigation.goBack()}
          acciones={<BotonRedondo icono="add" etiqueta="Nuevo mensaje" onPress={() => navigation.navigate("SupportTicket")} />}
        />
      }
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={paleta.marca} />}
    >
      <Aparece>
        <Chips opciones={FILTROS} valor={filtro} onCambiar={(f) => { hapticFeedback.selection(); setFiltro(f); }} />
      </Aparece>
      {cargando ? (
        <CargandoLista filas={4} />
      ) : error ? (
        <Aviso icono="cloud-offline-outline" mensaje="No pudimos cargar tus casos." accion="Reintentar" onAccion={() => { setCargando(true); cargar(); }} />
      ) : lista.length === 0 ? (
        <Aviso
          imagen={vacios.reclamos}
          icono="chatbubbles-outline"
          mensaje="Todavía no nos escribiste. Si algo sale mal con un movimiento, aquí verás cómo avanza tu caso."
          accion="Escribir a soporte"
          onAccion={() => navigation.navigate("SupportTicket")}
        />
      ) : visibles.length === 0 ? (
        <Aviso icono="filter-outline" mensaje="No hay casos con este filtro." accion="Ver todos" onAccion={() => setFiltro("todos")} />
      ) : (
        <View className={tablet ? "flex-row flex-wrap gap-4" : "gap-3"}>
          {visibles.map((t, i) => {
            const e = ESTADOS[t.estado] ?? ESTADOS.abierto;
            return (
              <Aparece key={t.id_ticket} indice={i} style={tablet ? { width: "48%", flexGrow: 1 } : undefined}>
                <Pulsa
                  accessibilityLabel={`Caso ${t.id_ticket}, ${t.asunto}, ${e.texto}`}
                  onPress={() => navigation.navigate("ReclamoDetalle", { id: t.id_ticket })}
                  className="rounded-tarjeta bg-superficie p-4 shadow-suave"
                >
                  <View className="flex-row items-center">
                    <View className={`h-10 w-10 items-center justify-center rounded-icono ${e.clase}`}>
                      <Ionicons name={e.icono} size={20} color={e.color} />
                    </View>
                    <View className="ml-3 flex-1">
                      <Text className="text-[12.5px] text-gris">
                        {CATEGORIA_TEXTO[t.categoria] ?? "Consulta"} · Caso #{t.id_ticket} · {fechaCorta(t.fecha)}
                      </Text>
                      <Text className="text-[15.5px] font-bold text-tinta" numberOfLines={1}>
                        {t.asunto}
                      </Text>
                    </View>
                  </View>
                  <Text className="mt-2 text-[13.5px] leading-[19px] text-gris" numberOfLines={2}>
                    {t.mensaje}
                  </Text>
                  <View className="mt-3 flex-row items-center justify-between">
                    <View className={`rounded-pildora px-3 py-1 ${e.clase}`}>
                      <Text className="text-[12.5px] font-bold" style={{ color: e.color }}>
                        {e.texto}
                      </Text>
                    </View>
                    {t.respuesta ? (
                      <View className="flex-row items-center gap-1">
                        <Ionicons name="chatbubble-ellipses" size={14} color={paleta.marca} />
                        <Text className="text-[12.5px] font-bold text-marca">Con respuesta</Text>
                      </View>
                    ) : null}
                  </View>
                </Pulsa>
              </Aparece>
            );
          })}
        </View>
      )}
    </Pantalla>
  );
};

export default PantallaReclamos;
