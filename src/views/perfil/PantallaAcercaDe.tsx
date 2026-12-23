import React from "react";
import { Image, View } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";
import Constants from "expo-constants";

import { espacios } from "../../ui/tokens";
import { Aparece, EncabezadoApp, FilaDato, Hoja, OpcionHoja, Pantalla } from "../../components/ui";

const icono = require("../../../assets/images/marca/icon.png");

/** Acerca de: versión, plataforma y enlaces a términos y ayuda. */
const PantallaAcercaDe = () => {
  const navigation = useNavigation<any>();
  const version = Constants.expoConfig?.version ?? "1.0.0";
  return (
    <Pantalla angosta encabezado={<EncabezadoApp titulo="Acerca de" subtitulo="FlashPay" onAtras={() => navigation.goBack()} />}>
      <Aparece>
        <Hoja className="items-center py-8">
          <Image source={icono} style={{ width: 88, height: 88, borderRadius: 22 }} accessibilityIgnoresInvertColors accessibilityLabel="Ícono de FlashPay" />
          <Text className="mt-4 text-[22px] font-extrabold text-tinta">FlashPay</Text>
          <Text className="mt-1 text-center text-[14px] text-gris">Tu billetera digital para enviar, cobrar y pagar al instante.</Text>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja>
          <FilaDato etiqueta="Versión" valor={version} separador />
          <FilaDato etiqueta="Plataforma" valor="React Native con Expo" separador />
          <FilaDato etiqueta="Soporte" valor="soporte@flashpay.com" separador={false} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="document-text-outline" texto="Términos y privacidad" onPress={() => navigation.navigate("Terms")} />
          <OpcionHoja icono="help-circle-outline" texto="Centro de ayuda" onPress={() => navigation.navigate("Help")} />
        </Hoja>
      </Aparece>
      <View>
        <Text className="text-center text-[12.5px] text-gris">Hecho con cuidado en Perú.</Text>
      </View>
    </Pantalla>
  );
};

export default PantallaAcercaDe;
