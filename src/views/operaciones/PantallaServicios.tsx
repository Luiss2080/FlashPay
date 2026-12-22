import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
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
              <View style={estilos.elegido}>
                {catElegido ? (
                  <View style={estilos.cajaElegido}>
                    <Image source={catElegido.imagen} style={estilos.imagenElegido} accessibilityIgnoresInvertColors />
                  </View>
                ) : (
                  <IconoMarca icono={iconoServicio(elegido.categoria || "", elegido.nombre)} tamano={52} />
                )}
                <View style={{ flex: 1, marginLeft: espacios.m }}>
                  <Text style={estilos.nombre}>{elegido.nombre}</Text>
                  <Text style={estilos.categoria}>{catElegido?.nombre ?? elegido.categoria ?? "Servicio"}</Text>
                </View>
                <Pulsa accessibilityLabel="Cambiar de servicio" onPress={() => setElegido(null)} style={estilos.cambiar}>
                  <Text style={estilos.textoCambiar}>Cambiar</Text>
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
              <View style={estilos.grilla}>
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
                      style={[estilos.casilla, activa && estilos.casillaActiva]}
                    >
                      <Image source={c.imagen} style={estilos.imagenCasilla} accessibilityIgnoresInvertColors />
                      <Text style={[estilos.textoCasilla, activa && { color: colors.primary }]} numberOfLines={1}>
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
                style={estilos.recarga}
              >
                <Image source={ilustraciones.recargaCelular} style={estilos.imagenRecarga} accessibilityIgnoresInvertColors />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.tituloRecarga}>Recarga de celular</Text>
                  <Text style={estilos.textoRecarga}>Saldo para tu línea o la de alguien más</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.primary} />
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

const estilos = StyleSheet.create({
  elegido: { flexDirection: "row", alignItems: "center" },
  cajaElegido: {
    width: 56,
    height: 56,
    borderRadius: radios.icono,
    backgroundColor: "#F5F3FF",
    alignItems: "center",
    justifyContent: "center",
  },
  imagenElegido: { width: 50, height: 50 },
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: espacios.s },
  casilla: {
    width: "31.5%",
    minHeight: 104,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: espacios.m,
    borderRadius: radios.boton,
    backgroundColor: neutros.blanco,
    borderWidth: 2,
    borderColor: "transparent",
    ...sombra,
  },
  casillaActiva: { borderColor: colors.primary, backgroundColor: "#F5F3FF" },
  imagenCasilla: { width: 56, height: 56 },
  recarga: {
    flexDirection: "row",
    alignItems: "center",
    gap: espacios.m,
    padding: espacios.m,
    borderRadius: radios.tarjeta,
    backgroundColor: "#F5F3FF",
    borderWidth: 1.5,
    borderColor: "#DDD6FE",
  },
  imagenRecarga: { width: 64, height: 64 },
  tituloRecarga: { fontSize: 15.5, fontWeight: "800", color: neutros.tinta },
  textoRecarga: { fontSize: 13, color: neutros.gris, marginTop: 2 },
  textoCasilla: { marginTop: 6, fontSize: 13, fontWeight: "700", color: neutros.tinta },
  nombre: { fontSize: 16, fontWeight: "800", color: neutros.tinta },
  categoria: { fontSize: 13, color: neutros.gris, marginTop: 2, textTransform: "capitalize" },
  cambiar: { paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 999, backgroundColor: "#EDE9FE" },
  textoCambiar: { color: colors.primary, fontWeight: "700", fontSize: 13.5 },
});

export default PantallaServicios;
