import React, { useState } from "react";
import { View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { erroresCambioClave, REGLAS_CLAVE } from "../../utils/reglasClave";
import { espacios, neutros } from "../../ui/tokens";
import {
  Aparece,
  BotonDegradado,
  Campo,
  DialogoApp,
  EncabezadoApp,
  Hoja,
  Pantalla,
  TituloSeccion,
} from "../../components/ui";
import { useTema } from "../../ui/tema";

/** Cambio de contraseña: actual, nueva y confirmación, con las reglas a la vista. */
const PantallaCambiarClave = () => {
  const { paleta } = useTema();
  const navigation = useNavigation<any>();
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listo, setListo] = useState(false);

  const errores = erroresCambioClave(actual, nueva, confirmar);
  const ver = (campo: keyof typeof errores) => (intentado ? errores[campo] : undefined);

  const guardar = async () => {
    setIntentado(true);
    if (Object.keys(errores).length > 0) {
      hapticFeedback.warning();
      return;
    }
    setCargando(true);
    try {
      const respuesta = await api.post("/api/user/password", {
        current_password: actual,
        new_password: nueva,
      });
      if (respuesta.data.status === "success") {
        hapticFeedback.success();
        setListo(true);
      } else {
        setError(respuesta.data.message || "No se pudo cambiar la contraseña.");
      }
    } catch (e: any) {
      hapticFeedback.error();
      setError(
        e?.response?.data?.message ||
          "No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.",
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Cambiar contraseña"
          subtitulo="Protege el acceso a tu billetera"
          onAtras={() => navigation.goBack()}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.xl}>
          <Campo
            etiqueta="Contraseña actual"
            icono="lock-closed-outline"
            value={actual}
            onChangeText={setActual}
            secreto
            autoComplete="current-password"
            textContentType="password"
            error={ver("actual")}
          />
          <Campo
            etiqueta="Contraseña nueva"
            icono="key-outline"
            value={nueva}
            onChangeText={setNueva}
            secreto
            autoComplete="new-password"
            textContentType="newPassword"
            error={ver("nueva")}
          />
          <Campo
            etiqueta="Confirmar contraseña nueva"
            icono="checkmark-done-outline"
            value={confirmar}
            onChangeText={setConfirmar}
            secreto
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={guardar}
            error={ver("confirmar")}
          />
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja>
          <TituloSeccion titulo="Tu contraseña nueva debe tener" />
          {REGLAS_CLAVE.map((regla) => {
            const cumple = regla.cumple(nueva);
            return (
              <View
                key={regla.id}
                className="flex-row items-center py-1"
                accessible
                accessibilityLabel={`${regla.texto}: ${cumple ? "cumple" : "falta"}`}
              >
                <Ionicons
                  name={cumple ? "checkmark-circle" : "ellipse-outline"}
                  size={20}
                  color={cumple ? paleta.exito : paleta.gris}
                />
                <Text className={`ml-2 text-[14px] ${cumple ? "text-tinta" : "text-gris"}`}>{regla.texto}</Text>
              </View>
            );
          })}
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <BotonDegradado texto="Guardar contraseña" icono="shield-checkmark-outline" onPress={guardar} cargando={cargando} />
      </Aparece>

      <DialogoApp
        visible={!!error}
        icono="alert-circle-outline"
        titulo="No se pudo cambiar"
        mensaje={error ?? undefined}
        onAceptar={() => setError(null)}
      />
      <DialogoApp
        visible={listo}
        icono="shield-checkmark-outline"
        titulo="Contraseña actualizada"
        mensaje="La próxima vez que entres usa tu contraseña nueva."
        onAceptar={() => {
          setListo(false);
          navigation.goBack();
        }}
      />
    </Pantalla>
  );
};

export default PantallaCambiarClave;
