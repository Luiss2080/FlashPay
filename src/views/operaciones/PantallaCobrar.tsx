import React, { useEffect, useMemo, useState } from "react";
import { Share, StyleSheet, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";

import { colors } from "../../utils/theme";
import { leerMonto, soles } from "../../utils/formato";
import { crearQRCobro } from "../../utils/qr";
import { espacios, neutros } from "../../ui/tokens";
import {
  Aparece,
  Aviso,
  BotonDegradado,
  BotonRedondo,
  Campo,
  Chips,
  EncabezadoApp,
  Hoja,
  Pantalla,
} from "../../components/ui";
import { Skeleton } from "../../components/common/Skeleton";

const MONTOS = ["10", "20", "50", "100"] as const;

/** Cobrar: QR propio con monto opcional para que otro usuario de FlashPay te pague. */
const PantallaCobrar = () => {
  const navigation = useNavigation<any>();
  const [usuario, setUsuario] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [texto, setTexto] = useState("");

  useEffect(() => {
    AsyncStorage.getItem("userData")
      .then((g) => g && setUsuario(JSON.parse(g)))
      .finally(() => setCargando(false));
  }, []);

  const monto = leerMonto(texto);
  const errorMonto = texto && monto === null ? "Escribe un monto válido, por ejemplo 25.50" : undefined;
  const qr = useMemo(() => (usuario ? crearQRCobro(usuario, monto) : ""), [usuario, monto]);

  const compartir = () =>
    Share.share({
      message: monto
        ? `Págame ${soles(monto)} con FlashPay${usuario?.telefono ? ` al ${usuario.telefono}` : ""}.`
        : `Págame con FlashPay${usuario?.telefono ? ` al ${usuario.telefono}` : ""}.`,
    }).catch(() => undefined);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Cobrar con QR"
          subtitulo="Muestra tu código para que te paguen"
          onAtras={() => navigation.goBack()}
          acciones={<BotonRedondo icono="share-social-outline" etiqueta="Compartir cobro" onPress={compartir} />}
        />
      }
    >
      {cargando ? (
        <Hoja style={estilos.centro}>
          <Skeleton width={220} height={220} />
        </Hoja>
      ) : !usuario ? (
        <Aviso icono="person-outline" mensaje="Inicia sesión para crear tu QR de cobro." accion="Ir al inicio de sesión" onAccion={() => navigation.replace("Login")} />
      ) : (
        <>
          <Aparece>
            <Hoja style={estilos.centro} relleno={espacios.xxl}>
              <View style={estilos.marcoQR} accessible accessibilityLabel={`Código QR de cobro${monto ? ` por ${soles(monto)}` : ""}`}>
                <QRCode value={qr} size={208} color={neutros.tinta} backgroundColor="#FFFFFF" />
              </View>
              <Text style={estilos.nombre}>{usuario.nombre}</Text>
              {usuario.telefono ? <Text style={estilos.telefono}>{usuario.telefono}</Text> : null}
              <View style={estilos.pildora}>
                <Text style={estilos.textoPildora}>{monto ? `Cobro de ${soles(monto)}` : "Monto libre"}</Text>
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <Hoja>
              <Campo
                etiqueta="Monto a cobrar (opcional)"
                icono="cash-outline"
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={texto}
                onChangeText={setTexto}
                error={errorMonto}
              />
              <Chips
                opciones={MONTOS.map((m) => ({ valor: m as string, texto: `S/ ${m}` }))}
                valor={MONTOS.find((m) => m === texto) ?? null}
                onCambiar={setTexto}
              />
            </Hoja>
          </Aparece>

          <Aparece indice={2}>
            <BotonDegradado texto="Compartir cobro" icono="share-social-outline" onPress={compartir} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
};

const estilos = StyleSheet.create({
  centro: { alignItems: "center" },
  marcoQR: { padding: espacios.m, borderRadius: 18, borderWidth: 2, borderColor: "#EDE9FE" },
  nombre: { marginTop: espacios.l, fontSize: 18, fontWeight: "800", color: neutros.tinta },
  telefono: { marginTop: 2, fontSize: 14, color: neutros.gris },
  pildora: {
    marginTop: espacios.m,
    backgroundColor: "#FEF3C7",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  textoPildora: { color: colors.secondaryDark, fontWeight: "700", fontSize: 13.5 },
});

export default PantallaCobrar;
