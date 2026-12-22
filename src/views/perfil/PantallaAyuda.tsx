import React, { useMemo, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { espacios, neutros } from "../../ui/tokens";
import { Aparece, Aviso, Buscador, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Pulsa, TituloSeccion } from "../../components/ui";

const PREGUNTAS = [
  { p: "¿Cómo agrego saldo?", r: "Desde Inicio toca «Agregar». Puedes usar tarjeta, un código de pago en efectivo, un voucher o un agente FlashPay." },
  { p: "¿Cómo envío dinero?", r: "Toca «Enviar», escribe el celular de la otra persona o elígela de tus contactos, pon el monto y confirma. Solo funciona con números que tienen FlashPay." },
  { p: "¿Cómo cobro con QR?", r: "En Perfil toca «Cobrar con QR». Puedes fijar un monto y mostrar o compartir tu código; quien lo escanee te paga al instante." },
  { p: "¿Puedo cancelar un envío?", r: "No. Los envíos son inmediatos. Si te equivocaste, abre el movimiento en Historial y toca «Reportar un problema»." },
  { p: "Olvidé mi contraseña", r: "En la pantalla de ingreso toca «¿Olvidaste tu contraseña?» y sigue los pasos." },
  { p: "¿Es seguro usar FlashPay?", r: "Tu sesión está protegida y puedes activar la huella en Seguridad. Nunca compartas tu contraseña: FlashPay jamás te la pedirá." },
];

/** Centro de ayuda: preguntas frecuentes con buscador y formas de contacto. */
const PantallaAyuda = () => {
  const navigation = useNavigation<any>();
  const [abierta, setAbierta] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const lista = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return PREGUNTAS.map((x, i) => ({ ...x, i })).filter((x) => !q || `${x.p} ${x.r}`.toLowerCase().includes(q));
  }, [busqueda]);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Centro de ayuda" subtitulo="¿En qué te podemos ayudar?" onAtras={() => navigation.goBack()} />}>
      <Aparece>
        <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar una duda" />
      </Aparece>
      <Aparece indice={1}>
        <TituloSeccion titulo="Preguntas frecuentes" />
        {lista.length === 0 ? (
          <Aviso icono="search-outline" mensaje="No encontramos esa duda. Escríbenos y te ayudamos." accion="Escribir a soporte" onAccion={() => navigation.navigate("SupportTicket")} />
        ) : (
          <Hoja relleno={espacios.s}>
            {lista.map((x, n) => {
              const abiertaEsta = abierta === x.i;
              return (
                <View key={x.i} style={n < lista.length - 1 && estilos.separador}>
                  <Pulsa
                    accessibilityRole="button"
                    accessibilityState={{ expanded: abiertaEsta }}
                    accessibilityLabel={x.p}
                    onPress={() => {
                      hapticFeedback.selection();
                      setAbierta(abiertaEsta ? null : x.i);
                    }}
                    style={estilos.pregunta}
                  >
                    <Text style={estilos.textoPregunta}>{x.p}</Text>
                    <Ionicons name={abiertaEsta ? "chevron-up" : "chevron-down"} size={20} color={colors.primary} />
                  </Pulsa>
                  {abiertaEsta ? <Text style={estilos.respuesta}>{x.r}</Text> : null}
                </View>
              );
            })}
          </Hoja>
        )}
      </Aparece>
      <Aparece indice={2}>
        <TituloSeccion titulo="Contáctanos" />
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="chatbubbles-outline" texto="Escribir a soporte" detalle="Te respondemos en tu correo" onPress={() => navigation.navigate("SupportTicket")} />
          <OpcionHoja icono="call-outline" texto="Llámanos" detalle="(01) 123-4567 · lunes a sábado" onPress={() => Linking.openURL("tel:011234567")} />
          <OpcionHoja icono="mail-outline" texto="Escríbenos" detalle="soporte@flashpay.com" onPress={() => Linking.openURL("mailto:soporte@flashpay.com")} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  separador: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: neutros.linea },
  pregunta: { flexDirection: "row", alignItems: "center", minHeight: 52, paddingHorizontal: espacios.m, gap: espacios.s },
  textoPregunta: { flex: 1, fontSize: 15, fontWeight: "700", color: neutros.tinta },
  respuesta: { fontSize: 14, color: neutros.gris, lineHeight: 20, paddingHorizontal: espacios.m, paddingBottom: espacios.m },
});

export default PantallaAyuda;
