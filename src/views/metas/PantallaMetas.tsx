import React, { useCallback, useState } from "react";
import { Image, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { soles } from "../../utils/formato";
import { iconoMeta } from "../../utils/iconosMeta";
import { imagenMeta, vacios } from "../../ui/imagenes";
import { espacios, neutros } from "../../ui/tokens";
import {
  Aparece,
  Aviso,
  BotonDegradado,
  CargandoLista,
  EncabezadoApp,
  Hoja,
  IconoMarca,
  Pantalla,
  Pulsa,
  useDialogos,
} from "../../components/ui";

const ABONOS = [10, 20, 50, 100];

/** Metas de ahorro con su avance; tocar una permite abonarle. */
const PantallaMetas = () => {
  const navigation = useNavigation<any>();
  const { opciones, avisar } = useDialogos();
  const [metas, setMetas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = await api.get("/api/metas");
      if (r.data.status === "success") setMetas(r.data.metas || []);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  // Recarga al volver de «Nueva meta».
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const abonar = async (meta: any, monto: number) => {
    try {
      const r = await api.post("/api/metas/add", { meta_id: meta.id_meta, amount: monto });
      if (r.data.status !== "success") throw new Error();
      hapticFeedback.success();
      cargar();
    } catch (e: any) {
      hapticFeedback.error();
      const motivo = e?.response?.data?.message;
      avisar({
        tipo: "error",
        titulo: "No se pudo abonar",
        mensaje: motivo === "Saldo insuficiente" ? `No tienes saldo suficiente para abonar ${soles(monto)}.` : "Revisa tu conexión e inténtalo de nuevo.",
      });
    }
  };

  const abrir = (meta: any) => {
    hapticFeedback.selection();
    opciones(
      `Abonar a «${meta.titulo}»`,
      ABONOS.map((m) => ({ icono: "add-circle-outline", texto: `Abonar ${soles(m)}`, onPress: () => abonar(meta, m) })),
    );
  };

  const total = metas.reduce((s, m) => s + (parseFloat(m.monto_actual) || 0), 0);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Mis metas"
          subtitulo={metas.length ? `Llevas ahorrado ${soles(total)}` : "Ahorra para lo que quieres"}
          onAtras={() => navigation.goBack()}
        />
      }
      refreshControl={
        <RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={colors.primary} />
      }
      pie={<BotonDegradado texto="Nueva meta" icono="add" onPress={() => navigation.navigate("CreateMeta")} />}
    >
      {cargando ? (
        <CargandoLista filas={3} />
      ) : error ? (
        <Aviso icono="cloud-offline-outline" mensaje="No pudimos cargar tus metas." accion="Reintentar" onAccion={() => { setCargando(true); cargar(); }} />
      ) : metas.length === 0 ? (
        <Aviso imagen={vacios.metas} icono="flag-outline" mensaje="Todavía no tienes metas de ahorro. Crea la primera." accion="Crear meta" onAccion={() => navigation.navigate("CreateMeta")} />
      ) : (
        metas.map((m, i) => {
          const actual = parseFloat(m.monto_actual) || 0;
          const objetivo = parseFloat(m.monto_objetivo) || 0;
          const avance = objetivo > 0 ? Math.min(actual / objetivo, 1) : 0;
          const lograda = avance >= 1;
          return (
            <Aparece key={m.id_meta ?? i} indice={i}>
              <Pulsa
                accessibilityLabel={`${m.titulo}: ${soles(actual)} de ${soles(objetivo)}, ${Math.round(avance * 100)} por ciento. Abonar`}
                onPress={() => abrir(m)}
              >
                <Hoja>
                  <View style={estilos.fila}>
                    {imagenMeta(m.icono) ? (
                      <Image source={imagenMeta(m.icono)!} style={estilos.imagen} accessibilityIgnoresInvertColors />
                    ) : (
                      <IconoMarca icono={iconoMeta(m.icono)} variante={lograda ? "acento" : "marca"} />
                    )}
                    <View style={estilos.textos}>
                      <Text style={estilos.titulo}>{m.titulo}</Text>
                      <Text style={estilos.montos}>
                        {soles(actual)} de {soles(objetivo)}
                      </Text>
                    </View>
                    <Text style={[estilos.porcentaje, lograda && { color: colors.success }]}>{Math.round(avance * 100)}%</Text>
                  </View>
                  <View style={estilos.barra}>
                    <View style={[estilos.relleno, { width: `${avance * 100}%`, backgroundColor: lograda ? colors.success : colors.secondary }]} />
                  </View>
                  {lograda ? <Text style={estilos.lograda}>¡Meta cumplida!</Text> : null}
                </Hoja>
              </Pulsa>
            </Aparece>
          );
        })
      )}
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center" },
  imagen: { width: 52, height: 52 },
  textos: { flex: 1, marginLeft: espacios.m },
  titulo: { fontSize: 16, fontWeight: "800", color: neutros.tinta },
  montos: { fontSize: 13.5, color: neutros.gris, marginTop: 2 },
  porcentaje: { fontSize: 16, fontWeight: "800", color: colors.primary },
  barra: { height: 10, borderRadius: 5, backgroundColor: "#EDE9FE", marginTop: espacios.m, overflow: "hidden" },
  relleno: { height: 10, borderRadius: 5 },
  lograda: { marginTop: espacios.s, color: colors.success, fontWeight: "700", fontSize: 13.5 },
});

export default PantallaMetas;
