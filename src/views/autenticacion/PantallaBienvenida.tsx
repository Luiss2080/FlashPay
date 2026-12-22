import React, { useRef, useState } from "react";
import { Animated, FlatList, Image, ImageSourcePropType, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { colors } from "../../utils/theme";
import { degradados, espacios } from "../../ui/tokens";
import { BotonDegradado, FondoDegradado, Pulsa } from "../../components/ui";
import { ilustraciones } from "../../ui/imagenes";

const DIAPOSITIVAS: { id: string; titulo: string; texto: string; imagen: ImageSourcePropType; icono?: keyof typeof Ionicons.glyphMap }[] = [
  { id: "1", titulo: "Envía dinero al instante", texto: "A tus amigos y familia en segundos, solo con su número de celular.", imagen: ilustraciones.bienvenidaEnviar },
  { id: "2", titulo: "Paga y recarga sin colas", texto: "Luz, agua, internet y recargas de celular desde donde estés.", imagen: ilustraciones.bienvenidaServicios },
  { id: "3", titulo: "Cobra con tu QR", texto: "Muestra tu código y recibe pagos al momento, con o sin monto fijo.", imagen: ilustraciones.marcoQr, icono: "qr-code" },
  { id: "4", titulo: "Tu dinero, protegido", texto: "Contraseña segura, ingreso con huella y avisos de cada movimiento.", imagen: ilustraciones.bienvenidaSeguridad },
];

/** Presentación de la app la primera vez (o desde Personalización). */
const PantallaBienvenida = () => {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  // Lado del círculo de la ilustración, en números (en web y Android el absoluteFill no la ajusta).
  const lado = Math.round(Math.min(width, 420) * 0.7);
  const insets = useSafeAreaInsets();
  const [actual, setActual] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const lista = useRef<FlatList>(null);
  const ultima = actual === DIAPOSITIVAS.length - 1;

  const terminar = async () => {
    await AsyncStorage.setItem("hasSeenOnboarding", "true");
    // Si se abrió desde Personalización, vuelve allí sin tocar la sesión.
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace("Login");
  };

  const siguiente = () => {
    if (ultima) terminar();
    else lista.current?.scrollToIndex({ index: actual + 1 });
  };

  return (
    <View style={estilos.contenedor}>
      <FondoDegradado colores={degradados.boton} id="bienvenida-fondo" />
      <View style={[estilos.arriba, { paddingTop: insets.top + espacios.m }]}>
        <Text style={estilos.marca}>FlashPay</Text>
        {!ultima ? (
          <Pulsa accessibilityLabel="Saltar la presentación" onPress={terminar} style={estilos.saltar}>
            <Text style={estilos.textoSaltar}>Saltar</Text>
          </Pulsa>
        ) : null}
      </View>
      <Animated.FlatList
        ref={lista as any}
        data={DIAPOSITIVAS}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(d) => d.id}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: true })}
        onMomentumScrollEnd={(e) => setActual(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[estilos.diapositiva, { width }]} accessible accessibilityLabel={`${item.titulo}. ${item.texto}`}>
            <View style={[estilos.ilustracion, { width: lado, height: lado }]}>
              <Image source={item.imagen} resizeMode="contain" style={{ position: "absolute", width: lado, height: lado }} accessibilityIgnoresInvertColors />
              {/* El marco QR viene vacío: se dibuja el código en el centro. */}
              {item.icono ? <Ionicons name={item.icono} size={Math.round(Math.min(width, 420) * 0.3)} color="#FFFFFF" /> : null}
            </View>
            <Text style={estilos.titulo}>{item.titulo}</Text>
            <Text style={estilos.texto}>{item.texto}</Text>
          </View>
        )}
      />
      <View style={[estilos.pie, { paddingBottom: insets.bottom + espacios.xl }]}>
        <View style={estilos.puntos} accessibilityLabel={`Paso ${actual + 1} de ${DIAPOSITIVAS.length}`}>
          {DIAPOSITIVAS.map((_, i) => {
            const rango = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Animated.View
                key={i}
                style={[
                  estilos.punto,
                  {
                    opacity: scrollX.interpolate({ inputRange: rango, outputRange: [0.35, 1, 0.35], extrapolate: "clamp" }),
                    transform: [{ scaleX: scrollX.interpolate({ inputRange: rango, outputRange: [1, 2.2, 1], extrapolate: "clamp" }) }],
                  },
                ]}
              />
            );
          })}
        </View>
        <BotonDegradado
          texto={ultima ? "Empezar" : "Siguiente"}
          icono={ultima ? "checkmark" : "arrow-forward"}
          variante="acento"
          onPress={siguiente}
        />
      </View>
    </View>
  );
};

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.primaryDark },
  arriba: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: espacios.xl },
  marca: { color: "#FFFFFF", fontSize: 20, fontWeight: "800", letterSpacing: 0.5 },
  saltar: { minHeight: 48, minWidth: 48, justifyContent: "center", alignItems: "flex-end" },
  textoSaltar: { color: "rgba(255,255,255,0.9)", fontWeight: "700", fontSize: 15 },
  diapositiva: { alignItems: "center", justifyContent: "center", paddingHorizontal: 36 },
  ilustracion: { aspectRatio: 1, alignItems: "center", justifyContent: "center", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.12)" },
  titulo: { marginTop: 36, fontSize: 26, fontWeight: "800", color: "#FFFFFF", textAlign: "center" },
  texto: { marginTop: espacios.m, fontSize: 16, color: "rgba(255,255,255,0.88)", textAlign: "center", lineHeight: 23 },
  pie: { paddingHorizontal: espacios.xl, gap: espacios.xl },
  puntos: { flexDirection: "row", justifyContent: "center", gap: 14 },
  punto: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.secondary },
});

export default PantallaBienvenida;
