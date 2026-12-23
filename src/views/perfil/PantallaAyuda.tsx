import React, { useMemo, useState } from "react";
import { Linking } from "react-native";
import { Text } from "../../components/ui/Texto";
import { useNavigation } from "@react-navigation/native";

import { hapticFeedback } from "../../utils/haptics";
import { espacios } from "../../ui/tokens";
import { Acordeon, Aparece, Aviso, Buscador, EncabezadoApp, Hoja, OpcionHoja, Pantalla, TituloSeccion } from "../../components/ui";

const PREGUNTAS = [
  { p: "¿Cómo agrego saldo?", r: "Desde Inicio toca «Agregar». Puedes usar tarjeta, un código de pago en efectivo, un voucher o un agente FlashPay." },
  { p: "¿Cómo envío dinero?", r: "Toca «Enviar», escribe el celular de la otra persona o elígela de tus contactos, pon el monto y confirma. Solo funciona con números que tienen FlashPay." },
  { p: "¿Cómo cobro con QR?", r: "En Perfil toca «Cobrar con QR». Puedes fijar un monto y mostrar o compartir tu código; quien lo escanee te paga al instante." },
  { p: "¿Puedo cancelar un envío?", r: "No. Los envíos son inmediatos. Si te equivocaste, abre el movimiento en Historial y toca «Reportar un problema»." },
  { p: "Olvidé mi contraseña", r: "En la pantalla de ingreso toca «¿Olvidaste tu contraseña?» y sigue los pasos." },
  { p: "¿Qué hago si perdí mi teléfono?", r: "Desde otro dispositivo ingresa a tu cuenta y en Perfil > Límites y bloqueo activa «Pausar todos los pagos». Luego cambia tu contraseña." },
  { p: "¿Cuánto puedo enviar al día?", r: "Tú eliges tus límites diarios en Perfil > Límites y bloqueo, entre S/ 50 y S/ 5,000 para envíos y otro tanto para servicios y recargas." },
  { p: "¿Cómo sigo un reclamo?", r: "En Perfil > Mis reclamos y consultas ves cada caso con su estado: recibido, en revisión o resuelto, y la respuesta de soporte." },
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
    <Pantalla angosta encabezado={<EncabezadoApp titulo="Centro de ayuda" subtitulo="¿En qué te podemos ayudar?" onAtras={() => navigation.goBack()} />}>
      <Aparece>
        <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar una duda" />
      </Aparece>
      <Aparece indice={1}>
        <TituloSeccion titulo="Preguntas frecuentes" />
        {lista.length === 0 ? (
          <Aviso icono="search-outline" mensaje="No encontramos esa duda. Escríbenos y te ayudamos." accion="Escribir a soporte" onAccion={() => navigation.navigate("SupportTicket")} />
        ) : (
          <Hoja relleno={espacios.s}>
            {lista.map((x, n) => (
              <Acordeon
                key={x.i}
                titulo={x.p}
                abierto={abierta === x.i}
                separador={n > 0}
                onCambiar={() => {
                  hapticFeedback.selection();
                  setAbierta(abierta === x.i ? null : x.i);
                }}
              >
                <Text className="text-[14px] leading-5 text-gris">{x.r}</Text>
              </Acordeon>
            ))}
          </Hoja>
        )}
      </Aparece>
      <Aparece indice={2}>
        <TituloSeccion titulo="Contáctanos" />
        <Hoja relleno={espacios.s}>
          <OpcionHoja icono="chatbubbles-outline" texto="Escribir a soporte" detalle="Consultas, reclamos y sugerencias" onPress={() => navigation.navigate("SupportTicket")} />
          <OpcionHoja icono="file-tray-full-outline" texto="Mis reclamos y consultas" detalle="Sigue el estado de tus casos" onPress={() => navigation.navigate("Reclamos")} />
          <OpcionHoja icono="call-outline" texto="Llámanos" detalle="(01) 123-4567 · lunes a sábado" onPress={() => Linking.openURL("tel:011234567")} />
          <OpcionHoja icono="mail-outline" texto="Escríbenos" detalle="soporte@flashpay.com" onPress={() => Linking.openURL("mailto:soporte@flashpay.com")} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
};

export default PantallaAyuda;
