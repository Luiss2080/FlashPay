import React from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "../../../components/ui/Texto";
import { useTema } from "../../../ui/tema";

/** Fila con la casilla «Recordarme» y el enlace a recuperar la contraseña. */
export const FilaRecordar = ({
  recordar,
  onCambiar,
  onOlvide,
}: {
  recordar: boolean;
  onCambiar: () => void;
  onOlvide: () => void;
}) => {
  const { paleta } = useTema();
  return (
    <View className="mb-5 mt-0.5 flex-row items-center justify-between">
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: recordar }}
        onPress={onCambiar}
        className="flex-row items-center"
        hitSlop={6}
      >
        <Ionicons
          name={recordar ? "checkbox" : "square-outline"}
          size={22}
          color={paleta.marca}
        />
        <Text className="ml-1.5 text-[14px] text-tinta">Recordarme</Text>
      </Pressable>
      <Pressable accessibilityRole="link" onPress={onOlvide} hitSlop={6}>
        <Text className="text-[14px] font-bold text-marca">¿Olvidaste tu contraseña?</Text>
      </Pressable>
    </View>
  );
};

/** Botón para entrar con la huella o el rostro. */
export const BotonBiometria = ({ onPress }: { onPress: () => void }) => {
  const { paleta } = useTema();
  return (
    <Pressable
      accessibilityRole="button"
      className="mt-4 flex-row items-center justify-center rounded-full border-[1.5px] border-linea py-3"
      onPress={onPress}
    >
      <Ionicons name="finger-print" size={26} color={paleta.marca} />
      <Text className="ml-2 text-[15px] font-semibold text-tinta">Ingresar con huella o rostro</Text>
    </Pressable>
  );
};

/** Enlace «¿No tienes cuenta? Regístrate aquí». */
export const EnlaceRegistro = ({ onPress }: { onPress: () => void }) => (
  <View className="mt-6 flex-row items-center justify-center gap-1.5">
    <Text className="text-[14px] text-gris">¿No tienes cuenta?</Text>
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6}>
      <Text className="text-[14px] font-bold text-marca">Regístrate aquí</Text>
    </Pressable>
  </View>
);
