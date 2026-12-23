import React, { useEffect, useRef } from "react";
import { Animated, Modal, Pressable, View } from "react-native";
import { Text } from "./Texto";
import { Ionicons } from "@expo/vector-icons";

import { espacios } from "../../ui/tokens";
import { BotonDegradado } from "./BotonDegradado";
import { Hoja } from "./Hoja";
import { IconoMarca } from "./IconoMarca";
import { useReducirMovimiento } from "./movimiento";

type Props = {
  visible: boolean;
  titulo: string;
  mensaje?: string;
  icono?: keyof typeof Ionicons.glyphMap;
  textoAceptar?: string;
  onAceptar: () => void;
  /** Si se indica, aparece un botón secundario «Cancelar». */
  textoCancelar?: string;
  onCancelar?: () => void;
};

/**
 * Diálogo centrado con el estilo de la app, en lugar de Alert.alert (equivale a `DialogoApp`).
 * Entra con un resorte suave; en tablet no pasa de 440 px de ancho.
 */
export function DialogoApp({
  visible,
  titulo,
  mensaje,
  icono = "information-circle-outline",
  textoAceptar = "Aceptar",
  onAceptar,
  textoCancelar,
  onCancelar,
}: Props) {
  const reducir = useReducirMovimiento();
  const entrada = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return;
    if (reducir) {
      entrada.setValue(1);
      return;
    }
    entrada.setValue(0);
    Animated.spring(entrada, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 8 }).start();
  }, [visible, reducir, entrada]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancelar ?? onAceptar}>
      <View className="flex-1 items-center justify-center bg-black/55 p-6">
        <Animated.View
          style={{
            width: "100%",
            maxWidth: 440,
            opacity: entrada,
            transform: [{ scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }],
          }}
        >
          <Hoja relleno={espacios.xxl}>
            <View className="items-center">
              <IconoMarca icono={icono} tamano={56} />
              <Text accessibilityRole="header" className="mt-3 text-center text-[19px] font-extrabold text-tinta">
                {titulo}
              </Text>
              {mensaje ? <Text className="mt-2 text-center text-[15px] leading-[21px] text-gris">{mensaje}</Text> : null}
            </View>
            <BotonDegradado texto={textoAceptar} onPress={onAceptar} style={{ marginTop: espacios.xl }} />
            {textoCancelar && onCancelar ? (
              <Pressable accessibilityRole="button" onPress={onCancelar} className="mt-3 items-center p-2">
                <Text className="text-[15px] font-bold text-marca">{textoCancelar}</Text>
              </Pressable>
            ) : null}
          </Hoja>
        </Animated.View>
      </View>
    </Modal>
  );
}
