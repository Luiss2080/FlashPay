import React, { useEffect, useRef, useState } from "react";
import { Animated, Image, ImageSourcePropType, Modal, Pressable, View } from "react-native";
import { Text } from "./Texto";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { espacios } from "../../ui/tokens";
import { IconoMarca } from "./IconoMarca";
import { Pulsa } from "./Pulsa";
import { useReducirMovimiento } from "./movimiento";
import { useTema } from "../../ui/tema";

export type OpcionHojaDatos = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  detalle?: string;
  onPress: () => void;
  /** Acción destructiva (se pinta en rojo). */
  peligro?: boolean;
  /** Imagen de catálogo en lugar del ícono (por ejemplo, la categoría de un servicio). */
  imagen?: ImageSourcePropType;
  /** Marca la opción elegida (por ejemplo, el orden actual). */
  activa?: boolean;
};

/** Fila de opción con ícono, texto y flecha (equivale a `OpcionHoja`). */
export function OpcionHoja({ icono, texto, detalle, onPress, peligro, imagen, activa }: OpcionHojaDatos) {
  const { paleta } = useTema();
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto}
      accessibilityState={activa !== undefined ? { selected: activa } : undefined}
      className="min-h-[56px] flex-row items-center py-2"
    >
      {peligro ? (
        <View className="h-[42px] w-[42px] items-center justify-center rounded-xl bg-peligro-suave">
          <Ionicons name={icono} size={22} color={paleta.peligro} />
        </View>
      ) : imagen ? (
        <View className="h-[42px] w-[42px] items-center justify-center rounded-icono bg-marca-tinte">
          <Image source={imagen} style={{ width: 38, height: 38 }} accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <IconoMarca icono={icono} tamano={42} />
      )}
      <View className="ml-3 flex-1">
        <Text className={`text-[15.5px] font-bold ${peligro ? "text-peligro" : "text-tinta"}`}>{texto}</Text>
        {detalle ? <Text className="mt-0.5 text-[13px] text-gris">{detalle}</Text> : null}
      </View>
      <Ionicons
        name={activa ? "checkmark-circle" : "chevron-forward"}
        size={activa ? 22 : 20}
        color={activa ? paleta.marca : paleta.gris}
      />
    </Pulsa>
  );
}

type Props = {
  visible: boolean;
  titulo: string;
  opciones: OpcionHojaDatos[];
  onCerrar: () => void;
};

/**
 * Hoja inferior con opciones (equivale a `HojaApp`). Sube con resorte y el velo aparece
 * con fundido; tocar fuera o «Cancelar» la cierra. En tablet no pasa de 560 px.
 */
export function HojaApp({ visible, titulo, opciones, onCerrar }: Props) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const avance = useRef(new Animated.Value(0)).current;
  const [montada, setMontada] = useState(visible);
  // Guarda lo último que mostró para que no se vacíe mientras baja.
  const ultimo = useRef({ titulo, opciones });
  if (visible) ultimo.current = { titulo, opciones };

  useEffect(() => {
    if (visible) {
      setMontada(true);
      if (reducir) avance.setValue(1);
      else Animated.spring(avance, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 5 }).start();
    } else if (montada) {
      if (reducir) {
        avance.setValue(0);
        setMontada(false);
      } else {
        Animated.timing(avance, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setMontada(false));
      }
    }
    // Solo reacciona al abrir o cerrar; `montada` y `avance` cambian por esta misma animación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  return (
    <Modal visible={montada} transparent animationType="none" onRequestClose={onCerrar}>
      <Animated.View style={{ flex: 1, opacity: avance }}>
        <Pressable className="flex-1 bg-black/45" onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
      </Animated.View>
      <Animated.View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: "center",
          transform: [{ translateY: avance.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) }],
        }}
      >
        <View className="w-full max-w-hoja rounded-t-tarjeta bg-superficie px-5 pt-3" style={{ paddingBottom: bottom + espacios.l }}>
          <View className="h-[5px] w-11 self-center rounded-full bg-linea" />
          <Text accessibilityRole="header" className="my-4 text-lg font-extrabold text-tinta">
            {ultimo.current.titulo}
          </Text>
          {ultimo.current.opciones.map((o, i) => (
            <OpcionHoja
              key={o.texto + i}
              {...o}
              onPress={() => {
                onCerrar();
                o.onPress();
              }}
            />
          ))}
          <Pressable accessibilityRole="button" onPress={onCerrar} className="mt-3 items-center py-3.5">
            <Text className="text-[15px] font-bold text-marca">Cancelar</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}
