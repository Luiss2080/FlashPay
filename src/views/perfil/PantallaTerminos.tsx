import React from "react";
import { StyleSheet, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { espacios, neutros } from "../../ui/tokens";
import { Aparece, EncabezadoApp, Hoja, Pantalla } from "../../components/ui";

const SECCIONES = [
  { t: "1. Uso del servicio", p: "FlashPay es una billetera digital para enviar y recibir dinero, pagar servicios y recargar celulares. Eres responsable de mantener en reserva tu contraseña y el acceso a tu teléfono." },
  { t: "2. Operaciones", p: "Los envíos entre cuentas FlashPay son inmediatos y no se pueden revertir desde la app. Revisa el número y el monto antes de confirmar." },
  { t: "3. Tarifas y comisiones", p: "FlashPay puede cobrar comisiones por algunos servicios. Siempre te las mostraremos antes de que confirmes la operación." },
  { t: "4. Privacidad", p: "Protegemos tus datos personales conforme a la ley vigente y solo los usamos para darte el servicio. No vendemos tu información." },
  { t: "5. Cambios en estos términos", p: "Podemos actualizar estos términos. Te avisaremos en la app y, si sigues usándola, se entenderá que aceptas la nueva versión." },
];

/** Términos y condiciones de FlashPay. */
const PantallaTerminos = () => {
  const navigation = useNavigation<any>();
  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Términos y condiciones" subtitulo="Última actualización: diciembre de 2026" onAtras={() => navigation.goBack()} />}>
      <Aparece>
        <Hoja relleno={espacios.xl}>
          <Text style={estilos.intro}>Al usar FlashPay aceptas estos términos. Léelos con calma; si tienes dudas, escríbenos desde Ayuda.</Text>
          {SECCIONES.map((s) => (
            <React.Fragment key={s.t}>
              <Text style={estilos.titulo} accessibilityRole="header">
                {s.t}
              </Text>
              <Text style={estilos.parrafo}>{s.p}</Text>
            </React.Fragment>
          ))}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  intro: { fontSize: 14.5, color: neutros.tinta, lineHeight: 21 },
  titulo: { fontSize: 16, fontWeight: "800", color: neutros.tinta, marginTop: espacios.l },
  parrafo: { fontSize: 14.5, color: neutros.gris, lineHeight: 21, marginTop: 4 },
});

export default PantallaTerminos;
