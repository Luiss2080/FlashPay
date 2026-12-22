import React, { useCallback, useEffect, useState } from "react";
import { Image, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { degradados, espacios, neutros, radios } from "../../ui/tokens";
import { imagenPromo, vacios } from "../../ui/imagenes";
import {
  Aparece,
  Aviso,
  CargandoLista,
  EncabezadoApp,
  FondoDegradado,
  Pantalla,
  Pulsa,
  useDialogos,
} from "../../components/ui";

type Icono = keyof typeof Ionicons.glyphMap;

/** Ícono para promociones sin imagen propia. Las fotos remotas de la base no se usan. */
function iconoPromo(texto: string): Icono {
  const t = texto.toLowerCase();
  if (/cine|pel[ií]cula/.test(t)) return "film-outline";
  if (/comida|combo|restaur|delivery/.test(t)) return "fast-food-outline";
  if (/ropa|moda|tienda/.test(t)) return "shirt-outline";
  if (/tecno|celular|accesorio/.test(t)) return "phone-portrait-outline";
  if (/viaje|vuelo|hotel/.test(t)) return "airplane-outline";
  return "gift-outline";
}

/** Promociones y beneficios para quienes pagan con FlashPay. */
const PantallaPromociones = () => {
  const navigation = useNavigation<any>();
  const { confirmar } = useDialogos();
  const [promos, setPromos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = await api.get("/api/promos");
      if (r.data.status === "success") setPromos(r.data.data || []);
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

  const abrir = async (p: any) => {
    hapticFeedback.selection();
    const pagar = await confirmar({
      titulo: p.titulo,
      mensaje: `${p.descripcion}${p.descuento ? `\n\nBeneficio: ${p.descuento}` : ""}`,
      icono: iconoPromo(`${p.titulo} ${p.descripcion}`),
      textoAceptar: "Pagar con QR",
      textoCancelar: "Cerrar",
    });
    if (pagar) navigation.navigate("QR");
  };

  return (
    <Pantalla
      conBarraInferior
      encabezado={<EncabezadoApp titulo="Promociones" subtitulo="Beneficios por pagar con FlashPay" />}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={() => {
            setRefrescando(true);
            cargar();
          }}
          tintColor={colors.primary}
        />
      }
    >
      {cargando ? (
        <CargandoLista filas={4} />
      ) : error ? (
        <Aviso
          icono="cloud-offline-outline"
          mensaje="No pudimos cargar las promociones."
          accion="Reintentar"
          onAccion={() => {
            setCargando(true);
            cargar();
          }}
        />
      ) : promos.length === 0 ? (
        <Aviso
          imagen={vacios.promociones}
          icono="gift-outline"
          mensaje="Por ahora no hay promociones. Vuelve pronto."
        />
      ) : (
        promos.map((p, i) => {
          const imagen = imagenPromo(`${p.titulo} ${p.descripcion}`);
          return (
            <Aparece key={p.id_promo ?? i} indice={i}>
              <Pulsa
                accessibilityLabel={`${p.titulo}. ${p.descuento || ""}. Ver detalle`}
                onPress={() => abrir(p)}
                style={estilos.tarjeta}
              >
                {imagen ? (
                  // La imagen (1000 × 500) ya trae el beneficio dibujado.
                  <Image source={imagen} style={estilos.imagen} resizeMode="cover" accessibilityIgnoresInvertColors />
                ) : (
                  <View style={estilos.banda}>
                    <FondoDegradado colores={i % 2 ? degradados.acento : degradados.boton} id={`promo-${i}`} />
                    <Ionicons
                      name={iconoPromo(`${p.titulo} ${p.descripcion}`)}
                      size={44}
                      color={i % 2 ? colors.onSecondary : "#FFFFFF"}
                    />
                    {p.descuento ? (
                      <View style={estilos.insignia}>
                        <Text style={estilos.textoInsignia}>{p.descuento}</Text>
                      </View>
                    ) : null}
                  </View>
                )}
                <View style={estilos.cuerpo}>
                  <Text style={estilos.titulo}>{p.titulo}</Text>
                  <Text style={estilos.descripcion} numberOfLines={2}>
                    {p.descripcion}
                  </Text>
                  <View style={estilos.verMas}>
                    <Text style={estilos.textoVerMas}>Ver detalle</Text>
                    <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                  </View>
                </View>
              </Pulsa>
            </Aparece>
          );
        })
      )}
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: neutros.blanco, borderRadius: radios.tarjeta, overflow: "hidden" },
  imagen: { width: "100%", aspectRatio: 2 },
  banda: { height: 110, alignItems: "center", justifyContent: "center" },
  insignia: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  textoInsignia: { color: colors.primaryDark, fontWeight: "800", fontSize: 13 },
  cuerpo: { padding: espacios.l },
  titulo: { fontSize: 16.5, fontWeight: "800", color: neutros.tinta },
  descripcion: { fontSize: 14, color: neutros.gris, marginTop: 4, lineHeight: 19 },
  verMas: { flexDirection: "row", alignItems: "center", marginTop: espacios.s, gap: 2 },
  textoVerMas: { color: colors.primary, fontWeight: "700", fontSize: 14 },
});

export default PantallaPromociones;
