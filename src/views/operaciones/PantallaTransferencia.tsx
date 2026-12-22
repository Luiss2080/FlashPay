import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import api from "../../services/api";
import { colors } from "../../utils/theme";
import { hapticFeedback } from "../../utils/haptics";
import { getAvatarColor, getInitials } from "../../utils/avatarUtils";
import { leerMonto, soles } from "../../utils/formato";
import { espacios, neutros } from "../../ui/tokens";
import {
  Aparece,
  BotonDegradado,
  Campo,
  Chips,
  EncabezadoApp,
  Hoja,
  Pantalla,
  Pulsa,
  TituloSeccion,
  useDialogos,
} from "../../components/ui";

const MONTOS = ["10", "20", "50", "100"];

/** Deja solo los dígitos de un teléfono (la base los guarda sin espacios). */
export const soloDigitos = (texto: string) => texto.replace(/\D/g, "");

/** Muestra un celular de 9 dígitos como «987 654 321». */
const conEspacios = (digitos: string) => digitos.replace(/^(\d{3})(\d{0,3})(\d{0,3}).*/, (_, a, b, c) => [a, b, c].filter(Boolean).join(" "));

/** Enviar dinero a otro número de FlashPay. */
const PantallaTransferencia = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { avisar, confirmar } = useDialogos();
  const [telefono, setTelefono] = useState("");
  const [texto, setTexto] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [contactos, setContactos] = useState<any[]>([]);
  const [saldo, setSaldo] = useState<number | null>(null);

  useEffect(() => {
    if (route.params?.phone) setTelefono(soloDigitos(String(route.params.phone)));
    if (route.params?.amount) setTexto(String(route.params.amount));
  }, [route.params]);

  useEffect(() => {
    api
      .get("/api/contacts")
      .then((r) => r.data.status === "success" && setContactos(r.data.contacts || []))
      .catch(() => undefined);
    AsyncStorage.getItem("userData").then((g) => {
      const u = g ? JSON.parse(g) : null;
      if (u?.saldo !== undefined) setSaldo(parseFloat(u.saldo));
    });
  }, []);

  const monto = leerMonto(texto);
  const errores = {
    telefono: telefono.length !== 9 ? "Escribe un celular de 9 dígitos" : undefined,
    monto: !texto
      ? "Escribe el monto"
      : monto === null
        ? "Escribe un monto válido, por ejemplo 25.50"
        : undefined,
  };

  const enviar = async () => {
    setIntentado(true);
    if (errores.telefono || errores.monto || monto === null) {
      hapticFeedback.warning();
      return;
    }
    const contacto = contactos.find((c) => soloDigitos(String(c.telefono || "")) === telefono);
    const ok = await confirmar({
      titulo: `¿Enviar ${soles(monto)}?`,
      mensaje: `A ${contacto?.alias || contacto?.nombre || conEspacios(telefono)}. Esta operación no se puede deshacer.`,
      icono: "paper-plane-outline",
      textoAceptar: "Enviar",
    });
    if (!ok) return;

    setEnviando(true);
    try {
      const r = await api.post("/api/transfer", { telefono, monto });
      if (r.data.status !== "success") throw new Error(r.data.message);
      hapticFeedback.success();
      // Guarda el contacto con su nombre real (el backend lo usa si no llega alias).
      api.post("/api/contacts", { contact_phone: telefono }).catch(() => undefined);
      navigation.replace("Comprobante", {
        amount: monto,
        type: "TRANSFERENCIA",
        recipient: r.data.destinatario || contacto?.nombre || conEspacios(telefono),
        transactionId: r.data.id_transaccion ? `TX-${r.data.id_transaccion}` : undefined,
        date: new Date().toLocaleString("es-PE"),
        status: "EXITOSO",
      });
    } catch (e: any) {
      hapticFeedback.error();
      avisar({
        tipo: "error",
        titulo: "No se pudo enviar",
        mensaje: e?.response?.data?.message || e?.message || "Revisa tu conexión e inténtalo de nuevo.",
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Enviar dinero"
          subtitulo={saldo !== null ? `Saldo disponible: ${soles(saldo)}` : "A cualquier número FlashPay"}
          onAtras={() => navigation.goBack()}
        />
      }
    >
      {contactos.length > 0 ? (
        <Aparece>
          <TituloSeccion titulo="Tus contactos" accion="Ver todos" onAccion={() => navigation.navigate("Favorites")} />
          <Hoja>
            <View style={estilos.contactos}>
              {contactos.slice(0, 5).map((c, i) => {
                const digitos = soloDigitos(String(c.telefono || ""));
                const elegido = digitos === telefono;
                const nombre = c.alias || c.nombre || "Contacto";
                return (
                  <Pulsa
                    key={c.id_contacto ?? i}
                    accessibilityLabel={`Elegir a ${nombre}`}
                    accessibilityState={{ selected: elegido }}
                    onPress={() => {
                      hapticFeedback.selection();
                      setTelefono(digitos);
                    }}
                    style={estilos.contacto}
                  >
                    <View
                      style={[
                        estilos.circulo,
                        { backgroundColor: getAvatarColor(nombre) },
                        elegido && estilos.circuloElegido,
                      ]}
                    >
                      <Text style={estilos.iniciales}>{getInitials(nombre)}</Text>
                    </View>
                    <Text style={estilos.nombre} numberOfLines={1}>
                      {nombre}
                    </Text>
                  </Pulsa>
                );
              })}
            </View>
          </Hoja>
        </Aparece>
      ) : null}

      <Aparece indice={1}>
        <Hoja relleno={espacios.xl}>
          <Campo
            etiqueta="Número de celular"
            icono="call-outline"
            placeholder="987 654 321"
            keyboardType="phone-pad"
            value={conEspacios(telefono)}
            onChangeText={(t) => setTelefono(soloDigitos(t).slice(0, 9))}
            maxLength={11}
            error={intentado && errores.telefono}
          />
          <Campo
            etiqueta="Monto a enviar"
            icono="cash-outline"
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={texto}
            onChangeText={setTexto}
            error={intentado && errores.monto}
          />
          <Chips opciones={MONTOS.map((m) => ({ valor: m, texto: `S/ ${m}` }))} valor={MONTOS.includes(texto) ? texto : null} onCambiar={setTexto} />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <BotonDegradado texto={monto ? `Enviar ${soles(monto)}` : "Enviar"} icono="paper-plane-outline" onPress={enviar} cargando={enviando} />
      </Aparece>
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  contactos: { flexDirection: "row", justifyContent: "space-between" },
  contacto: { alignItems: "center", width: 58 },
  circulo: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  circuloElegido: { borderWidth: 3, borderColor: colors.secondary },
  iniciales: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },
  nombre: { marginTop: 6, fontSize: 12, color: neutros.tinta, textAlign: "center" },
});

export default PantallaTransferencia;
