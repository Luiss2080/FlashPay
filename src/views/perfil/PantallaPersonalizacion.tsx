import React, { useEffect, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { espacios, neutros } from "../../ui/tokens";
import { Aparece, EncabezadoApp, Hoja, IconoMarca, OpcionHoja, Pantalla, TituloSeccion, useDialogos } from "../../components/ui";

/** Preferencias de la app guardadas en el teléfono. */
const PantallaPersonalizacion = () => {
  const navigation = useNavigation<any>();
  const { confirmar } = useDialogos();
  const [ocultarSaldo, setOcultarSaldo] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("setting_hideBalance").then((v) => setOcultarSaldo(v === "true"));
  }, []);

  const cambiarOcultar = async (v: boolean) => {
    hapticFeedback.selection();
    setOcultarSaldo(v);
    await AsyncStorage.setItem("setting_hideBalance", String(v));
  };

  const verBienvenida = async () => {
    const ok = await confirmar({
      titulo: "¿Ver la bienvenida otra vez?",
      mensaje: "Te mostraremos la presentación de FlashPay. Tu sesión no se cierra.",
      icono: "sparkles-outline",
      textoAceptar: "Ver ahora",
    });
    if (ok) navigation.navigate("Onboarding");
  };

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Personalización" subtitulo="Ajusta FlashPay a tu gusto" onAtras={() => navigation.goBack()} />}>
      <Aparece>
        <TituloSeccion titulo="Privacidad" />
        <Hoja relleno={espacios.s}>
          <View style={estilos.fila}>
            <IconoMarca icono="eye-off-outline" tamano={40} />
            <View style={estilos.textos}>
              <Text style={estilos.titulo}>Ocultar saldo al abrir</Text>
              <Text style={estilos.detalle}>En el inicio verás «S/ ••••» hasta que toques el ojo.</Text>
            </View>
            <Switch
              value={ocultarSaldo}
              onValueChange={cambiarOcultar}
              trackColor={{ true: colors.primary, false: neutros.linea }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Ocultar saldo al abrir"
            />
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <TituloSeccion titulo="Apariencia" />
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="sparkles-outline" texto="Ver la bienvenida" detalle="La presentación de la app" onPress={verBienvenida} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", minHeight: 64, paddingHorizontal: espacios.m, paddingVertical: espacios.s },
  textos: { flex: 1, marginHorizontal: espacios.m },
  titulo: { fontSize: 15.5, fontWeight: "700", color: neutros.tinta },
  detalle: { fontSize: 13, color: neutros.gris, marginTop: 2, lineHeight: 18 },
});

export default PantallaPersonalizacion;
