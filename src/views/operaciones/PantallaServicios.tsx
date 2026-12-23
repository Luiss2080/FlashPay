import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Image, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { leerMonto, soles } from "../../utils/formato";
import { espacios, neutros, radios, sombra } from "../../ui/tokens";
import { categoriaServicio, categoriasServicio, ilustraciones } from "../../ui/imagenes";
import {
  Aparece,
  Aviso,
  BotonDegradado,
  Buscador,
  CargandoLista,
  Campo,
  EncabezadoApp,
  Hoja,
  IconoMarca,
  OpcionHoja,
  Pantalla,
  Pulsa,
  TituloSeccion,
  useDialogos,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

type Icono = keyof typeof Ionicons.glyphMap;

/** Ícono según la categoría o el nombre del servicio (sin colores de marcas). */
export function iconoServicio(categoria: string, nombre: string): Icono {
  const t = `${categoria} ${nombre}`.toLowerCase();
  if (/luz|electric|energ/.test(t)) return "flash-outline";
  if (/agua/.test(t)) return "water-outline";
  if (/gas/.test(t)) return "flame-outline";
  if (/internet|cable|tv|fibra/.test(t)) return "wifi-outline";
  if (/telefon|celular|movil|móvil/.test(t)) return "phone-portrait-outline";
  if (/educa|colegio|univers/.test(t)) return "school-outline";
  return "receipt-outline";
}

/** Pago de servicios: elegir la empresa y pagar con el código de cliente. */
const PantallaServicios = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { avisar, confirmar } = useDialogos();
  const [servicios, setServicios] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<string | null>(null);
  const [elegido, setElegido] = useState<any>(null);
  const [codigo, setCodigo] = useState("");
  const [texto, setTexto] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [pagando, setPagando] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    setCargando(true);
    try {
      const r = await api.get("/api/services");
      if (r.data.status === "success") setServicios(r.data.services || []);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return servicios.filter((s) => {
      const cat = categoriaServicio(s.categoria || "", s.nombre);
      if (categoria && cat?.clave !== categoria) return false;
      return (
        !q ||
        String(s.nombre).toLowerCase().includes(q) ||
        String(s.categoria || "").toLowerCase().includes(q) ||
        (cat?.nombre.toLowerCase().includes(q) ?? false)
      );
    });
  }, [servicios, busqueda, categoria]);

  /** Categorías que tienen al menos un servicio, para no mostrar casillas vacías. */
  const conServicios = useMemo(
    () => categoriasServicio.filter((c) => servicios.some((s) => categoriaServicio(s.categoria || "", s.nombre)?.clave === c.clave)),
    [servicios],
  );
  const catElegido = elegido ? categoriaServicio(elegido.categoria || "", elegido.nombre) : null;

  const monto = leerMonto(texto);
  const errores = {
    codigo: !codigo.trim() ? "Escribe tu código o número de suministro" : undefined,
    monto: !texto ? "Escribe el monto del recibo" : monto === null ? "Escribe un monto válido" : undefined,
  };

  const pagar = async () => {
    setIntentado(true);
    if (errores.codigo || errores.monto || monto === null) {
      hapticFeedback.warning();
      return;
    }
    const ok = await confirmar({
      titulo: `¿Pagar ${soles(monto)}?`,
      mensaje: `${elegido.nombre} · código ${codigo.trim()}`,
      icono: iconoServicio(elegido.categoria || "", elegido.nombre),
      textoAceptar: "Pagar",
    });
    if (!ok) return;
    setPagando(true);
    try {
      const r = await api.post("/api/services", { id_servicio: elegido.id_servicio, codigo_cliente: codigo.trim(), monto });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      navigation.replace("Comprobante", {
        amount: monto,
        type: "SERVICIO",
        recipient: elegido.nombre,
        detail: `Código de cliente: ${codigo.trim()}`,
        transactionId: r.data.id_transaccion ? `TX-${r.data.id_transaccion}` : undefined,
        date: new Date().toLocaleString("es-PE"),
        status: "EXITOSO",
      });
    } catch (e: any) {
      hapticFeedback.error();
      avisar({
        tipo: "error",
        titulo: "No se pudo pagar",
        mensaje: e?.response?.data?.message || e?.message || "Revisa tu conexión e inténtalo de nuevo.",
      });
    } finally {
      setPagando(false);
    }
  };

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={elegido ? "Pagar servicio" : "Pago de servicios"}
          subtitulo={elegido ? elegido.nombre : "Luz, agua, internet y más"}
          onAtras={() => (elegido ? setElegido(null) : navigation.goBack())}
        />
      }
    >
      {elegido ? (
        <>
          <Aparece>
            <Hoja>
              <View className="flex-row items-center">
                {catElegido ? (
                  <View className="h-14 w-14 items-center justify-center rounded-icono bg-marca-tinte">
                    <Image source={catElegido.imagen} style={{ width: 50, height: 50 }} accessibilityIgnoresInvertColors />
                  </View>
                ) : (
                  <IconoMarca icono={iconoServicio(elegido.categoria || "", elegido.nombre)} tamano={52} />
                )}
                <View style={{ flex: 1, marginLeft: espacios.m }}>
                  <Text className="text-base font-extrabold text-tinta">{elegido.nombre}</Text>
                  <Text className="mt-0.5 text-[13px] capitalize text-gris">{catElegido?.nombre ?? elegido.categoria ?? "Servicio"}</Text>
                </View>
                <Pulsa accessibilityLabel="Cambiar de servicio" onPress={() => setElegido(null)} className="min-h-[40px] justify-center rounded-full bg-marca-suave px-3.5">
                  <Text className="text-[13.5px] font-bold text-marca">Cambiar</Text>
                </Pulsa>
              </View>
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl}>
              <Campo
                etiqueta="Código de cliente o suministro"
                icono="barcode-outline"
                placeholder="Está en tu recibo"
                autoCapitalize="characters"
                value={codigo}
                onChangeText={setCodigo}
                error={intentado && errores.codigo}
              />
              <Campo
                etiqueta="Monto a pagar"
                icono="cash-outline"
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={texto}
                onChangeText={setTexto}
                error={intentado && errores.monto}
              />
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            <BotonDegradado texto={monto ? `Pagar ${soles(monto)}` : "Pagar"} icono="card-outline" onPress={pagar} cargando={pagando} />
          </Aparece>
        </>
      ) : (
        <>
          <Aparece>
            <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar empresa o servicio" />
          </Aparece>
          {!cargando && !error && conServicios.length > 1 ? (
            <Aparece indice={1}>
              <TituloSeccion titulo="Categorías" />
              <View className="flex-row flex-wrap gap-2">
                {conServicios.map((c) => {
                  const activa = categoria === c.clave;
                  return (
                    <Pulsa
                      key={c.clave}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: activa }}
                      accessibilityLabel={`Ver servicios de ${c.nombre}`}
                      onPress={() => {
                        hapticFeedback.selection();
                        setCategoria(activa ? null : c.clave);
                      }}
                      className={`min-h-[104px] w-[31.5%] items-center justify-center rounded-boton border-2 py-3 shadow-suave ${activa ? "border-marca bg-marca-tinte" : "border-transparent bg-superficie"}`}
                    >
                      <Image source={c.imagen} style={{ width: 56, height: 56 }} accessibilityIgnoresInvertColors />
                      <Text className={`mt-1.5 text-[13px] font-bold ${activa ? "text-marca" : "text-tinta"}`} numberOfLines={1}>
                        {c.nombre}
                      </Text>
                    </Pulsa>
                  );
                })}
              </View>
            </Aparece>
          ) : null}
          {!categoria && !busqueda ? (
            <Aparece indice={1}>
              <Pulsa
                accessibilityLabel="Recarga de celular"
                onPress={() => navigation.navigate("TopUp")}
                className="flex-row items-center gap-3 rounded-tarjeta border-[1.5px] border-marca-borde bg-marca-tinte p-3"
              >
                <Image source={ilustraciones.recargaCelular} style={{ width: 64, height: 64 }} accessibilityIgnoresInvertColors />
                <View style={{ flex: 1 }}>
                  <Text className="text-[15.5px] font-extrabold text-tinta">Recarga de celular</Text>
                  <Text className="mt-0.5 text-[13px] text-gris">Saldo para tu línea o la de alguien más</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={paleta.marca} />
              </Pulsa>
            </Aparece>
          ) : null}
          {cargando ? (
            <CargandoLista filas={6} />
          ) : error ? (
            <Aviso icono="cloud-offline-outline" mensaje="No pudimos cargar los servicios." accion="Reintentar" onAccion={cargar} />
          ) : filtrados.length === 0 ? (
            <Aviso
              icono="search-outline"
              mensaje={servicios.length ? "Ningún servicio coincide con la búsqueda." : "Todavía no hay servicios disponibles."}
              accion={servicios.length ? "Ver todos" : undefined}
              onAccion={
                servicios.length
                  ? () => {
                      setBusqueda("");
                      setCategoria(null);
                    }
                  : undefined
              }
            />
          ) : (
            <Aparece indice={2}>
              <TituloSeccion
                titulo={categoria ? (categoriasServicio.find((c) => c.clave === categoria)?.nombre ?? "Empresas") : "Empresas"}
              />
              <Hoja relleno={espacios.s}>
                {filtrados.map((s, i) => (
                  <OpcionHoja
                    key={s.id_servicio ?? i}
                    icono={iconoServicio(s.categoria || "", s.nombre)}
                    imagen={categoriaServicio(s.categoria || "", s.nombre)?.imagen}
                    texto={s.nombre}
                    detalle={categoriaServicio(s.categoria || "", s.nombre)?.nombre ?? (s.categoria || undefined)}
                    onPress={() => {
                      hapticFeedback.selection();
                      setElegido(s);
                      setIntentado(false);
                      setCodigo("");
                      setTexto("");
                    }}
                  />
                ))}
              </Hoja>
            </Aparece>
          )}
        </>
      )}
    </Pantalla>
  );
};

export default PantallaServicios;
