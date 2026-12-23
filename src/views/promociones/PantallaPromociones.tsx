import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { useDiseno } from "../../ui/responsive";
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
  ImagenAncha,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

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
  const { paleta } = useTema();
  const { tablet } = useDiseno();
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
          tintColor={paleta.marca}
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
        <View className={tablet ? "flex-row flex-wrap gap-4" : "gap-5"}>
        {promos.map((p, i) => {
          const imagen = imagenPromo(`${p.titulo} ${p.descripcion}`);
          return (
            <Aparece key={p.id_promo ?? i} indice={i} style={tablet ? { width: "48%", flexGrow: 1 } : undefined}>
              <Pulsa
                accessibilityLabel={`${p.titulo}. ${p.descuento || ""}. Ver detalle`}
                onPress={() => abrir(p)}
                className="overflow-hidden rounded-tarjeta bg-superficie"
              >
                {imagen ? (
                  // La imagen (1000 × 500) ya trae el beneficio dibujado.
                  <ImagenAncha source={imagen} proporcion={2} accessibilityIgnoresInvertColors />
                ) : (
                  <View className="h-[110px] items-center justify-center">
                    <FondoDegradado colores={i % 2 ? degradados.acento : degradados.boton} id={`promo-${i}`} />
                    <Ionicons
                      name={iconoPromo(`${p.titulo} ${p.descripcion}`)}
                      size={44}
                      color={i % 2 ? colors.onSecondary : "#FFFFFF"}
                    />
                    {p.descuento ? (
                      <View className="absolute right-3 top-3 rounded-pildora bg-[#FFFFFF] px-3 py-[5px]">
                        <Text className="text-[13px] font-extrabold text-marca-oscuro">{p.descuento}</Text>
                      </View>
                    ) : null}
                  </View>
                )}
                <View className="p-4">
                  <Text className="text-[16.5px] font-extrabold text-tinta">{p.titulo}</Text>
                  <Text className="mt-1 text-[14px] leading-[19px] text-gris" numberOfLines={2}>
                    {p.descripcion}
                  </Text>
                  <View className="mt-2 flex-row items-center gap-0.5">
                    <Text className="text-[14px] font-bold text-marca">Ver detalle</Text>
                    <Ionicons name="chevron-forward" size={16} color={paleta.marca} />
                  </View>
                </View>
              </Pulsa>
            </Aparece>
          );
        })}
        </View>
      )}
    </Pantalla>
  );
};

export default PantallaPromociones;
