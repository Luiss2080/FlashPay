import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { getAvatarColor, getInitials } from "../../utils/avatarUtils";
import { espacios, neutros } from "../../ui/tokens";
import { useDiseno } from "../../ui/responsive";
import { soles } from "../../utils/formato";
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
  TituloSeccion,
  useDialogos,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

const conEspacios = (t: string) => String(t || "").replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3");

/** Mis contactos: frecuentes, enviar con un toque, buscar, guardar y eliminar con «Deshacer». */
const PantallaFavoritos = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const { opciones, toast } = useDialogos();
  const { tablet } = useDiseno();
  const [contactos, setContactos] = useState<any[]>([]);
  const [frecuentes, setFrecuentes] = useState<any[]>([]);
  const borrados = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [r, f] = await Promise.all([
        api.get("/api/contacts"),
        api.get("/api/contacts/frequent").catch(() => null),
      ]);
      if (r.data.status === "success") {
        setContactos((r.data.contacts || []).filter((c: any) => !borrados.current.has(c.id_contacto)));
      } else setError(true);
      setFrecuentes(f?.data?.frequent || []);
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

  // Al salir, los borrados pendientes se confirman en el backend.
  useEffect(() => {
    const mapa = borrados.current;
    return () => {
      mapa.forEach((t, id) => {
        clearTimeout(t);
        api.delete(`/api/contacts/${id}`).catch(() => undefined);
      });
      mapa.clear();
    };
  }, []);

  const telefonosGuardados = useMemo(() => new Set(contactos.map((c) => String(c.telefono))), [contactos]);

  const guardar = async (f: any) => {
    try {
      const r = await api.post("/api/contacts", { contact_phone: f.telefono });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      toast({ mensaje: `${f.nombre} ahora está en tus contactos`, icono: "person-add" });
      cargar();
    } catch (e: any) {
      toast({ mensaje: e?.response?.data?.message || "No pudimos guardarlo", icono: "alert-circle-outline" });
    }
  };

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const digitos = q.replace(/\D/g, "");
    return contactos.filter((c) => {
      if (!q) return true;
      const nombre = `${c.alias || ""} ${c.nombre || ""}`.toLowerCase();
      return nombre.includes(q) || (digitos.length > 0 && String(c.telefono || "").includes(digitos));
    });
  }, [contactos, busqueda]);

  const eliminar = (c: any, nombre: string) => {
    hapticFeedback.warning();
    const id = c.id_contacto;
    setContactos((lista) => lista.filter((x) => x.id_contacto !== id));
    const t = setTimeout(async () => {
      borrados.current.delete(id);
      try {
        await api.delete(`/api/contacts/${id}`);
      } catch {
        toast({ mensaje: "No se pudo eliminar. Revisa tu conexión.", icono: "cloud-offline-outline" });
        cargar();
      }
    }, 4500);
    borrados.current.set(id, t);
    toast({
      mensaje: `Eliminaste a ${nombre}`,
      icono: "trash-outline",
      duracion: 4500,
      accion: {
        texto: "Deshacer",
        onPress: () => {
          clearTimeout(t);
          borrados.current.delete(id);
          setContactos((lista) => [...lista, c].sort((a, b) => String(a.alias).localeCompare(String(b.alias))));
        },
      },
    });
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
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={() => { setRefrescando(true); cargar(); }} tintColor={paleta.marca} />}
      pie={<BotonDegradado texto="Enviar a un número nuevo" icono="person-add-outline" onPress={() => navigation.navigate("Transfer")} />}
    >
      {!cargando && frecuentes.length > 0 && !busqueda ? (
        <Aparece>
          <Hoja>
          <TituloSeccion titulo="A quién le envías más" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3 pb-1">
            {frecuentes.map((f, i) => {
              const guardado = telefonosGuardados.has(String(f.telefono));
              return (
                <Aparece key={f.id_usuario} indice={i}>
                  <View className="w-[132px] items-center rounded-boton bg-fondo p-3">
                  <Pulsa
                    accessibilityLabel={`${f.nombre}, ${f.veces} envíos. Enviar dinero`}
                    onPress={() => navigation.navigate("Transfer", { phone: f.telefono })}
                    className="items-center"
                  >
                    <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: getAvatarColor(f.nombre) }}>
                      <Text className="text-[15px] font-extrabold text-white">{getInitials(f.nombre)}</Text>
                    </View>
                    <Text className="mt-2 text-center text-[13.5px] font-bold text-tinta" numberOfLines={1}>
                      {f.nombre}
                    </Text>
                    <Text className="text-[12px] text-gris">
                      {f.veces} {Number(f.veces) === 1 ? "envío" : "envíos"} · {soles(f.total)}
                    </Text>
                  </Pulsa>
                    {guardado ? (
                      <View className="mt-2 flex-row items-center gap-1">
                        <Ionicons name="heart" size={13} color={paleta.marca} />
                        <Text className="text-[12px] font-bold text-marca">Guardado</Text>
                      </View>
                    ) : (
                      <Pulsa accessibilityLabel={`Guardar a ${f.nombre} en contactos`} onPress={() => guardar(f)} className="mt-2 rounded-pildora bg-marca-suave px-3 py-1">
                        <Text className="text-[12px] font-bold text-marca">Guardar</Text>
                      </Pulsa>
                    )}
                  </View>
                </Aparece>
              );
            })}
          </ScrollView>
          </Hoja>
        </Aparece>
      ) : null}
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
          <TituloSeccion titulo="Mis contactos" />
          <Hoja relleno={espacios.s} className={tablet ? "flex-row flex-wrap" : ""}>
            {filtrados.map((c, i) => {
              const nombre = c.alias || c.nombre || "Contacto";
              return (
                <Pulsa
                  key={c.id_contacto ?? i}
                  accessibilityLabel={`${nombre}, ${conEspacios(c.telefono)}. Opciones`}
                  onPress={() => abrir(c)}
                  className={`min-h-[64px] flex-row items-center px-3 py-2 ${tablet ? "w-1/2" : ""} ${
                    (tablet ? i >= 2 : i > 0) ? "border-t border-linea" : ""
                  }`}
                >
                  <View className="h-[46px] w-[46px] items-center justify-center rounded-full" style={{ backgroundColor: getAvatarColor(nombre) }}>
                    <Text className="text-[15px] font-extrabold text-white">{getInitials(nombre)}</Text>
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="text-[15.5px] font-bold text-tinta" numberOfLines={1}>
                      {nombre}
                    </Text>
                    <Text className="mt-0.5 text-[13.5px] text-gris">{conEspacios(c.telefono) || c.email}</Text>
                  </View>
                  <Ionicons name="ellipsis-horizontal" size={20} color={paleta.gris} />
                </Pulsa>
              );
            })}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
};

export default PantallaFavoritos;
