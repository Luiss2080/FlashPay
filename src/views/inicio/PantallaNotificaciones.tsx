import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { fechaHora } from "../../utils/formato";
import { espacios, neutros } from "../../ui/tokens";
import { vacios } from "../../ui/imagenes";
import { Aparece, Aviso, CargandoLista, EncabezadoApp, Hoja, Pantalla, Pulsa } from "../../components/ui";

type Icono = keyof typeof Ionicons.glyphMap;

const ESTILO_TIPO: Record<string, { icono: Icono; fondo: string; color: string }> = {
  promo: { icono: "pricetag-outline", fondo: "#FEF3C7", color: "#B45309" },
  seguridad: { icono: "shield-checkmark-outline", fondo: "#DCFCE7", color: "#15803D" },
  transaccion: { icono: "swap-horizontal-outline", fondo: "#EDE9FE", color: "#6D28D9" },
};
const POR_DEFECTO = { icono: "notifications-outline" as Icono, fondo: "#EDE9FE", color: "#6D28D9" };

/** Avisos de la cuenta; las nuevas se marcan y una promo lleva a Promociones. */
const PantallaNotificaciones = () => {
  const navigation = useNavigation<any>();
  const [lista, setLista] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = await api.get("/api/notifications");
      if (r.data.status === "success") setLista(r.data.notifications || []);
      else setError(true);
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

  const nuevas = lista.filter((n) => !Number(n.leido)).length;

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Notificaciones"
          subtitulo={nuevas ? `${nuevas} ${nuevas === 1 ? "nueva" : "nuevas"}` : "Estás al día"}
          onAtras={() => navigation.goBack()}
        />
      }
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={colors.primary} />}
    >
      {cargando ? (
        <CargandoLista filas={5} />
      ) : error ? (
        <Aviso icono="cloud-offline-outline" mensaje="No pudimos cargar tus notificaciones." accion="Reintentar" onAccion={() => { setCargando(true); cargar(); }} />
      ) : lista.length === 0 ? (
        <Aviso imagen={vacios.notificaciones} icono="notifications-off-outline" mensaje="No tienes notificaciones por ahora." />
      ) : (
        <Aparece>
          <Hoja relleno={espacios.s}>
            {lista.map((n, i) => {
              const e = ESTILO_TIPO[String(n.tipo)] || POR_DEFECTO;
              const nueva = !Number(n.leido);
              const contenido = (
                <>
                  <View style={[estilos.icono, { backgroundColor: e.fondo }]}>
                    <Ionicons name={e.icono} size={22} color={e.color} />
                  </View>
                  <View style={estilos.textos}>
                    <Text style={[estilos.titulo, nueva && { fontWeight: "800" }]}>{n.titulo}</Text>
                    <Text style={estilos.mensaje}>{n.mensaje}</Text>
                    <Text style={estilos.fecha}>{fechaHora(n.fecha)}</Text>
                  </View>
                  {nueva ? <View style={estilos.punto} accessibilityLabel="Nueva" /> : null}
                </>
              );
              const estiloFila = [estilos.fila, i < lista.length - 1 && estilos.separador];
              return n.tipo === "promo" ? (
                <Pulsa
                  key={n.id_notificacion ?? i}
                  accessibilityLabel={`${n.titulo}. ${n.mensaje}. Ver promociones`}
                  onPress={() => navigation.navigate("Home", { screen: "Promos" })}
                  style={estiloFila}
                >
                  {contenido}
                </Pulsa>
              ) : (
                <View key={n.id_notificacion ?? i} style={estiloFila} accessible accessibilityLabel={`${nueva ? "Nueva. " : ""}${n.titulo}. ${n.mensaje}`}>
                  {contenido}
                </View>
              );
            })}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "flex-start", padding: espacios.m },
  separador: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: neutros.linea },
  icono: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  textos: { flex: 1, marginLeft: espacios.m },
  titulo: { fontSize: 15, fontWeight: "700", color: neutros.tinta },
  mensaje: { fontSize: 14, color: neutros.gris, marginTop: 2, lineHeight: 19 },
  fecha: { fontSize: 12, color: neutros.gris, marginTop: 6 },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.secondary, marginTop: 6, marginLeft: 6 },
});

export default PantallaNotificaciones;
