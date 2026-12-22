import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { leerMonto, soles } from "../../utils/formato";
import { espacios, neutros } from "../../ui/tokens";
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
    return servicios.filter(
      (s) => !q || String(s.nombre).toLowerCase().includes(q) || String(s.categoria || "").toLowerCase().includes(q),
    );
  }, [servicios, busqueda]);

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
                <IconoMarca icono={iconoServicio(elegido.categoria || "", elegido.nombre)} tamano={52} />
                <View style={{ flex: 1, marginLeft: espacios.m }}>
                  <Text style={estilos.nombre}>{elegido.nombre}</Text>
                  {elegido.categoria ? <Text style={estilos.categoria}>{elegido.categoria}</Text> : null}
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
          {cargando ? (
            <CargandoLista filas={6} />
          ) : error ? (
            <Aviso icono="cloud-offline-outline" mensaje="No pudimos cargar los servicios." accion="Reintentar" onAccion={cargar} />
          ) : filtrados.length === 0 ? (
            <Aviso
              icono="search-outline"
              mensaje={servicios.length ? "Ningún servicio coincide con la búsqueda." : "Todavía no hay servicios disponibles."}
              accion={servicios.length ? "Borrar búsqueda" : undefined}
              onAccion={servicios.length ? () => setBusqueda("") : undefined}
            />
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.s}>
                {filtrados.map((s, i) => (
                  <OpcionHoja
                    key={s.id_servicio ?? i}
                    icono={iconoServicio(s.categoria || "", s.nombre)}
                    texto={s.nombre}
                    detalle={s.categoria || undefined}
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
  nombre: { fontSize: 16, fontWeight: "800", color: neutros.tinta },
  categoria: { fontSize: 13, color: neutros.gris, marginTop: 2, textTransform: "capitalize" },
  cambiar: { paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 999, backgroundColor: "#EDE9FE" },
  textoCambiar: { color: colors.primary, fontWeight: "700", fontSize: 13.5 },
});

export default PantallaServicios;
