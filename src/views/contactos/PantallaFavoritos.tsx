import React, { useCallback, useMemo, useState } from "react";
import { RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { getAvatarColor, getInitials } from "../../utils/avatarUtils";
import { espacios, neutros } from "../../ui/tokens";
import { vacios } from "../../ui/imagenes";
import {
  Aparece,
  Aviso,
  BotonDegradado,
  Buscador,
  CargandoLista,
  EncabezadoApp,
  Hoja,
  Pantalla,
  Pulsa,
  useDialogos,
} from "../../components/ui";

const conEspacios = (t: string) => String(t || "").replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3");

/** Mis contactos: enviar dinero con un toque, buscar y eliminar. */
const PantallaFavoritos = () => {
  const navigation = useNavigation<any>();
  const { opciones, confirmar, avisar } = useDialogos();
  const [contactos, setContactos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = await api.get("/api/contacts");
      if (r.data.status === "success") setContactos(r.data.contacts || []);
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

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const digitos = q.replace(/\D/g, "");
    return contactos.filter((c) => {
      if (!q) return true;
      const nombre = `${c.alias || ""} ${c.nombre || ""}`.toLowerCase();
      return nombre.includes(q) || (digitos.length > 0 && String(c.telefono || "").includes(digitos));
    });
  }, [contactos, busqueda]);

  const eliminar = async (c: any, nombre: string) => {
    hapticFeedback.warning();
    const ok = await confirmar({
      titulo: `¿Eliminar a ${nombre}?`,
      mensaje: "Dejará de aparecer en tus contactos. Puedes volver a agregarlo al enviarle dinero.",
      icono: "trash-outline",
      textoAceptar: "Eliminar",
    });
    if (!ok) return;
    try {
      const r = await api.delete(`/api/contacts/${c.id_contacto}`);
      if (r.data.status !== "success") throw new Error();
      setContactos((lista) => lista.filter((x) => x.id_contacto !== c.id_contacto));
      hapticFeedback.success();
    } catch {
      hapticFeedback.error();
      avisar({ tipo: "error", titulo: "No se pudo eliminar", mensaje: "Revisa tu conexión e inténtalo de nuevo." });
    }
  };

  const abrir = (c: any) => {
    const nombre = c.alias || c.nombre || "Contacto";
    hapticFeedback.selection();
    opciones(nombre, [
      {
        icono: "paper-plane-outline",
        texto: "Enviar dinero",
        detalle: conEspacios(c.telefono),
        onPress: () => navigation.navigate("Transfer", { phone: c.telefono }),
      },
      { icono: "trash-outline", texto: "Eliminar contacto", peligro: true, onPress: () => eliminar(c, nombre) },
    ]);
  };

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Mis contactos"
          subtitulo={contactos.length ? `${contactos.length} ${contactos.length === 1 ? "contacto" : "contactos"}` : "Las personas a las que envías dinero"}
          onAtras={() => navigation.goBack()}
        />
      }
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={colors.primary} />}
      pie={<BotonDegradado texto="Enviar a un número nuevo" icono="person-add-outline" onPress={() => navigation.navigate("Transfer")} />}
    >
      {contactos.length > 0 ? (
        <Aparece>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre o número" />
        </Aparece>
      ) : null}
      {cargando ? (
        <CargandoLista filas={5} />
      ) : error ? (
        <Aviso icono="cloud-offline-outline" mensaje="No pudimos cargar tus contactos." accion="Reintentar" onAccion={() => { setCargando(true); cargar(); }} />
      ) : contactos.length === 0 ? (
        <Aviso imagen={vacios.favoritos} icono="people-outline" mensaje="Aún no tienes contactos. Se guardan solos cuando envías dinero." accion="Enviar dinero" onAccion={() => navigation.navigate("Transfer")} />
      ) : filtrados.length === 0 ? (
        <Aviso icono="search-outline" mensaje="Ningún contacto coincide con la búsqueda." accion="Borrar búsqueda" onAccion={() => setBusqueda("")} />
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.s}>
            {filtrados.map((c, i) => {
              const nombre = c.alias || c.nombre || "Contacto";
              return (
                <Pulsa
                  key={c.id_contacto ?? i}
                  accessibilityLabel={`${nombre}, ${conEspacios(c.telefono)}. Opciones`}
                  onPress={() => abrir(c)}
                  style={[estilos.fila, i < filtrados.length - 1 && estilos.separador]}
                >
                  <View style={[estilos.avatar, { backgroundColor: getAvatarColor(nombre) }]}>
                    <Text style={estilos.iniciales}>{getInitials(nombre)}</Text>
                  </View>
                  <View style={estilos.textos}>
                    <Text style={estilos.nombre} numberOfLines={1}>
                      {nombre}
                    </Text>
                    <Text style={estilos.telefono}>{conEspacios(c.telefono) || c.email}</Text>
                  </View>
                  <Ionicons name="ellipsis-horizontal" size={20} color={neutros.gris} />
                </Pulsa>
              );
            })}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", minHeight: 64, paddingHorizontal: espacios.m, paddingVertical: espacios.s },
  separador: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: neutros.linea },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  iniciales: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },
  textos: { flex: 1, marginLeft: espacios.m },
  nombre: { fontSize: 15.5, fontWeight: "700", color: neutros.tinta },
  telefono: { fontSize: 13.5, color: neutros.gris, marginTop: 2 },
});

export default PantallaFavoritos;
