import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { leerMonto } from "../../utils/formato";
import { ICONOS_META } from "../../utils/iconosMeta";
import { imagenMeta } from "../../ui/imagenes";
import { espacios, neutros, radios } from "../../ui/tokens";
import {
  Aparece,
  BotonDegradado,
  Campo,
  EncabezadoApp,
  Hoja,
  Pantalla,
  Pulsa,
  TituloSeccion,
  useDialogos,
} from "../../components/ui";

/** Crear una meta de ahorro: nombre, monto objetivo e ícono. */
const PantallaCrearMeta = () => {
  const navigation = useNavigation<any>();
  const { avisar } = useDialogos();
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [icono, setIcono] = useState(ICONOS_META[0].valor);
  const [intentado, setIntentado] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const monto = leerMonto(texto);
  const errores = {
    titulo: !titulo.trim() ? "Ponle un nombre a tu meta" : titulo.trim().length > 60 ? "Máximo 60 caracteres" : undefined,
    monto: !texto ? "Escribe cuánto quieres ahorrar" : monto === null ? "Escribe un monto válido" : undefined,
  };

  const guardar = async () => {
    setIntentado(true);
    if (errores.titulo || errores.monto || monto === null) {
      hapticFeedback.warning();
      return;
    }
    setGuardando(true);
    try {
      const r = await api.post("/api/metas", { title: titulo.trim(), target_amount: monto, icon: icono });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      navigation.goBack();
    } catch (e: any) {
      hapticFeedback.error();
      avisar({ tipo: "error", titulo: "No se pudo crear la meta", mensaje: e?.response?.data?.message || "Revisa tu conexión e inténtalo de nuevo." });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Nueva meta" subtitulo="¿Para qué quieres ahorrar?" onAtras={() => navigation.goBack()} />}
      pie={<BotonDegradado texto="Crear meta" icono="flag-outline" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl}>
          <Campo
            etiqueta="Nombre de la meta"
            icono="create-outline"
            placeholder="Ej. Viaje a Cusco"
            value={titulo}
            onChangeText={setTitulo}
            maxLength={60}
            error={intentado && errores.titulo}
          />
          <Campo
            etiqueta="Monto objetivo"
            icono="cash-outline"
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={texto}
            onChangeText={setTexto}
            error={intentado && errores.monto}
          />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <TituloSeccion titulo="Ícono" />
        <View style={estilos.rejilla}>
          {ICONOS_META.map((i) => {
            const activo = i.valor === icono;
            return (
              <Pulsa
                key={i.valor}
                accessibilityRole="radio"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={i.texto}
                onPress={() => {
                  hapticFeedback.selection();
                  setIcono(i.valor);
                }}
                style={[estilos.opcion, activo && estilos.activa]}
              >
                {imagenMeta(i.valor) ? (
                  <Image source={imagenMeta(i.valor)!} style={estilos.imagen} accessibilityIgnoresInvertColors />
                ) : (
                  <Ionicons name={i.icono} size={26} color={colors.primary} />
                )}
                <Text style={[estilos.texto, activo && { color: colors.primary }]}>{i.texto}</Text>
              </Pulsa>
            );
          })}
        </View>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  rejilla: { flexDirection: "row", flexWrap: "wrap", gap: espacios.s },
  opcion: {
    width: "23%",
    aspectRatio: 1,
    borderRadius: radios.boton,
    backgroundColor: neutros.blanco,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderWidth: 1.5,
    borderColor: neutros.linea,
  },
  // Con imagen se marca con borde y fondo suave para no tapar el dibujo.
  activa: { backgroundColor: "#EDE9FE", borderColor: colors.primary, borderWidth: 2.5 },
  imagen: { width: 40, height: 40 },
  texto: { fontSize: 11.5, fontWeight: "700", color: neutros.tinta },
});

export default PantallaCrearMeta;
