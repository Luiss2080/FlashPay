import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshControl, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { soles } from "../../utils/formato";
import { useDiseno } from "../../ui/responsive";
import { vacios } from "../../ui/imagenes";
import { Skeleton } from "../../components/common/Skeleton";
import {
  Aparece,
  Aviso,
  BarraProgreso,
  Chips,
  COLORES_GRAFICO,
  ContadorAnimado,
  EncabezadoApp,
  GraficoBarras,
  GraficoDona,
  Hoja,
  Pantalla,
  TituloSeccion,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

type Periodo = "3" | "6" | "12";
const PERIODOS: { valor: Periodo; texto: string }[] = [
  { valor: "3", texto: "3 meses" },
  { valor: "6", texto: "6 meses" },
  { valor: "12", texto: "12 meses" },
];

const ICONO_CATEGORIA: Record<string, keyof typeof Ionicons.glyphMap> = {
  transferencia: "paper-plane-outline",
  pago: "qr-code-outline",
  recarga: "phone-portrait-outline",
  servicio: "flash-outline",
};

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const nombreMes = (aaaamm: string, largo = false) => {
  const [a, m] = aaaamm.split("-").map(Number);
  const corto = MESES[(m || 1) - 1];
  return largo ? `${corto} ${a}` : corto;
};

type Resumen = {
  meses: { mes: string; gastos: number; ingresos: number }[];
  categorias: { tipo: string; nombre: string; total: number; porcentaje: number }[];
  total_gastos: number;
  total_ingresos: number;
};

/** Estadísticas: gastos e ingresos por mes y gastos por categoría, con gráficos animados. */
const PantallaEstadisticas = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { tablet } = useDiseno();
  const [periodo, setPeriodo] = useState<Periodo>("6");
  const [mes, setMes] = useState<string | null>(null);
  const [datos, setDatos] = useState<Resumen | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = await api.get(`/api/stats?meses=${periodo}${mes ? `&mes=${mes}` : ""}`);
      if (r.data.status === "success") setDatos(r.data);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, [periodo, mes]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const barras = useMemo(
    () => (datos?.meses ?? []).map((m) => ({ etiqueta: nombreMes(m.mes), valor: m.gastos, valor2: m.ingresos })),
    [datos],
  );
  const indiceMes = mes && datos ? datos.meses.findIndex((m) => m.mes === mes) : undefined;
  const promedio = datos && datos.meses.length ? datos.meses.reduce((s, m) => s + m.gastos, 0) / datos.meses.length : 0;
  const ahorro = datos ? datos.total_ingresos - datos.total_gastos : 0;

  const tocarMes = (i: number) => {
    hapticFeedback.selection();
    const elegido = datos?.meses[i]?.mes ?? null;
    setMes(elegido === mes ? null : elegido);
  };

  const resumen = datos ? (
    <View className="flex-row gap-3">
      <Hoja className="flex-1">
        <View className="flex-row items-center gap-1.5">
          <View className="h-2.5 w-2.5 rounded-full bg-marca" />
          <Text className="text-[13px] text-gris">Gastos</Text>
        </View>
        <ContadorAnimado valor={datos.total_gastos} className="mt-1 text-[19px] font-extrabold text-tinta" numberOfLines={1} adjustsFontSizeToFit />
      </Hoja>
      <Hoja className="flex-1">
        <View className="flex-row items-center gap-1.5">
          <View className="h-2.5 w-2.5 rounded-full bg-ambar" />
          <Text className="text-[13px] text-gris">Ingresos</Text>
        </View>
        <ContadorAnimado valor={datos.total_ingresos} className="mt-1 text-[19px] font-extrabold text-tinta" numberOfLines={1} adjustsFontSizeToFit />
      </Hoja>
    </View>
  ) : null;

  const graficoMeses = datos ? (
    <Hoja>
      <TituloSeccion titulo="Por mes" />
      <GraficoBarras datos={barras} activa={indiceMes === -1 ? undefined : indiceMes} onTocar={tocarMes} formato={soles} alto={tablet ? 200 : 150} />
      <View className="mt-3 flex-row items-center justify-between">
        <Text className="text-[13px] text-gris">Promedio de gasto mensual</Text>
        <Text className="text-[14px] font-bold text-tinta">{soles(promedio)}</Text>
      </View>
      <Text className="mt-1 text-[12.5px] text-gris">Toca un mes para ver sus categorías.</Text>
    </Hoja>
  ) : null;

  const graficoCategorias = datos ? (
    <Hoja>
      <TituloSeccion titulo={mes ? `Categorías de ${nombreMes(mes, true)}` : "En qué gastas"} accion={mes ? "Ver todo" : undefined} onAccion={() => setMes(null)} />
      {datos.categorias.length === 0 ? (
        <Text className="py-6 text-center text-[14px] text-gris">No hay gastos en este periodo.</Text>
      ) : (
        <>
          <View className="items-center py-2">
            <GraficoDona
              datos={datos.categorias.map((c) => ({ etiqueta: c.nombre, valor: c.total }))}
              centro={soles(datos.total_gastos)}
              subcentro="en total"
            />
          </View>
          {datos.categorias.map((c, i) => (
            <Aparece key={c.tipo} indice={i}>
              <View className={`py-3 ${i > 0 ? "border-t border-linea" : ""}`}>
                <View className="mb-2 flex-row items-center">
                  <View className="h-9 w-9 items-center justify-center rounded-icono" style={{ backgroundColor: `${COLORES_GRAFICO[i % COLORES_GRAFICO.length]}22` }}>
                    <Ionicons name={ICONO_CATEGORIA[c.tipo] ?? "ellipse-outline"} size={18} color={COLORES_GRAFICO[i % COLORES_GRAFICO.length]} />
                  </View>
                  <Text className="ml-3 flex-1 text-[15px] font-bold text-tinta">{c.nombre}</Text>
                  <Text className="text-[14px] font-bold text-tinta">{soles(c.total)}</Text>
                  <Text className="ml-2 w-12 text-right text-[13px] text-gris">{c.porcentaje} %</Text>
                </View>
                <BarraProgreso fraccion={c.porcentaje / 100} color={COLORES_GRAFICO[i % COLORES_GRAFICO.length]} />
              </View>
            </Aparece>
          ))}
        </>
      )}
    </Hoja>
  ) : null;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Estadísticas" subtitulo="Cómo se mueve tu dinero" onAtras={() => navigation.goBack()} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={paleta.marca} />}
    >
      <Aparece>
        <Chips
          opciones={PERIODOS}
          valor={periodo}
          onCambiar={(p) => {
            hapticFeedback.selection();
            setMes(null);
            setPeriodo(p);
          }}
        />
      </Aparece>
      {cargando ? (
        <View className="gap-3">
          <View className="flex-row gap-3">
            <Skeleton height={76} className="flex-1 rounded-tarjeta" width="48%" />
            <Skeleton height={76} className="flex-1 rounded-tarjeta" width="48%" />
          </View>
          <Skeleton height={220} className="rounded-tarjeta" />
          <Skeleton height={260} className="rounded-tarjeta" />
        </View>
      ) : error || !datos ? (
        <Aviso icono="cloud-offline-outline" mensaje="No pudimos calcular tus estadísticas." accion="Reintentar" onAccion={() => { setCargando(true); cargar(); }} />
      ) : datos.total_gastos === 0 && datos.total_ingresos === 0 ? (
        <Aviso
          imagen={vacios.estadisticas}
          icono="pie-chart-outline"
          mensaje="Aún no hay movimientos en este periodo. Cuando envíes, pagues o recargues, verás aquí en qué se va tu dinero."
          accion="Enviar dinero"
          onAccion={() => navigation.navigate("Transfer")}
        />
      ) : (
        <>
          <Aparece indice={1}>{resumen}</Aparece>
          <Aparece indice={2}>
            <Hoja className={`flex-row items-center ${ahorro >= 0 ? "bg-exito-suave" : "bg-peligro-suave"}`}>
              <Ionicons name={ahorro >= 0 ? "trending-up" : "trending-down"} size={22} color={ahorro >= 0 ? paleta.exito : paleta.peligro} />
              <Text className="ml-3 flex-1 text-[14px] text-tinta">
                {ahorro >= 0 ? "En este periodo te quedaron " : "En este periodo gastaste "}
                <Text className="font-extrabold">{soles(Math.abs(ahorro))}</Text>
                {ahorro >= 0 ? " a favor." : " más de lo que ingresaste."}
              </Text>
            </Hoja>
          </Aparece>
          {tablet ? (
            <Aparece indice={3}>
              <View className="flex-row items-start gap-5">
                <View className="flex-1">{graficoMeses}</View>
                <View className="flex-1">{graficoCategorias}</View>
              </View>
            </Aparece>
          ) : (
            <>
              <Aparece indice={3}>{graficoMeses}</Aparece>
              <Aparece indice={4}>{graficoCategorias}</Aparece>
            </>
          )}
        </>
      )}
    </Pantalla>
  );
};

export default PantallaEstadisticas;
