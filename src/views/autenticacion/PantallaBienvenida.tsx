import React, { useRef, useState } from "react";
import { Animated, FlatList, Image, ImageSourcePropType, useWindowDimensions, View } from "react-native";
import { Text } from "../../components/ui/Texto";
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

/** Presentación de la app la primera vez (o desde Preferencias), con pasos, puntos y «Saltar». */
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
    // Si se abrió desde Preferencias, vuelve allí sin tocar la sesión.
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace("Login");
  };

  const siguiente = () => {
    if (ultima) terminar();
    else lista.current?.scrollToIndex({ index: actual + 1 });
  };

  return (
    <View className="flex-1 bg-marca-oscuro">
      <FondoDegradado colores={degradados.boton} id="bienvenida-fondo" />
      <View className="flex-row items-center justify-between px-5" style={{ paddingTop: insets.top + espacios.m }}>
        <Text className="text-titulo font-extrabold tracking-wide text-white">FlashPay</Text>
        {!ultima ? (
          <Pulsa accessibilityLabel="Saltar la presentación" onPress={terminar} className="min-h-[48px] min-w-[48px] items-end justify-center">
            <Text className="text-[15px] font-bold text-white/90">Saltar</Text>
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
          <View className="items-center justify-center px-9" style={{ width }} accessible accessibilityLabel={`${item.titulo}. ${item.texto}`}>
            <View className="aspect-square items-center justify-center rounded-full bg-white/[0.12]" style={{ width: lado, height: lado }}>
              <Image source={item.imagen} resizeMode="contain" style={{ position: "absolute", width: lado, height: lado }} accessibilityIgnoresInvertColors />
              {/* El marco QR viene vacío: se dibuja el código en el centro. */}
              {item.icono ? <Ionicons name={item.icono} size={Math.round(Math.min(width, 420) * 0.3)} color="#FFFFFF" /> : null}
            </View>
            <Text className="mt-9 text-center text-[26px] font-extrabold text-white">{item.titulo}</Text>
            <Text className="mt-3 max-w-[520px] text-center text-base leading-[23px] text-white/[0.88]">{item.texto}</Text>
          </View>
        )}
      />
      <View className="w-full max-w-formulario gap-5 self-center px-5" style={{ paddingBottom: insets.bottom + espacios.xl }}>
        <View className="flex-row justify-center gap-3.5" accessibilityLabel={`Paso ${actual + 1} de ${DIAPOSITIVAS.length}`}>
          {DIAPOSITIVAS.map((_, i) => {
            const rango = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Animated.View
                key={i}
                style={[
                  { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.secondary },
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

export default PantallaBienvenida;
