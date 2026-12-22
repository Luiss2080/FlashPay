import React, { useRef, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Dimensions,
  Animated,
} from "react-native";
import { Text, Button, Title } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colors } from "../../utils/theme";
import { IconoMarca } from "../../components/ui/IconoMarca";

const { width, height } = Dimensions.get("window");

const slides = [
  {
    id: "1",
    title: "Envía dinero al instante",
    description:
      "Transfiere a tus amigos y familiares en segundos, sin comisiones.",
    icon: "paper-plane" as const,
  },
  {
    id: "2",
    title: "Paga tus servicios",
    description:
      "Olvídate de las colas. Luz, agua, teléfono y más, desde tu celular.",
    icon: "flash" as const,
  },
  {
    id: "3",
    title: "Seguridad Total",
    description:
      "Tus transacciones protegidas con la mejor tecnología de encriptación.",
    icon: "shield-checkmark" as const,
  },
];

const PantallaBienvenida = () => {
  // ...
  const navigation = useNavigation<any>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef(null);

  const handleFinish = async () => {
    await AsyncStorage.setItem("hasSeenOnboarding", "true");
    // Si se abrió desde Personalización, vuelve allí sin tocar la sesión.
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace("Login");
  };

  const RenderItem = ({ item }: any) => {
    return (
      <View style={styles.slide}>
        {/* TODO: usar las ilustraciones de bienvenida de docs/IMAGENES-CODEX.md cuando existan. */}
        <View style={{ marginBottom: 50 }}>
          <IconoMarca icono={item.icon} tamano={Math.round(width * 0.42)} variante="acento" />
        </View>
        <Title style={styles.title}>{item.title}</Title>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={slidesRef}
        data={slides}
        renderItem={({ item }) => <RenderItem item={item} />}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => item.id}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          {
            useNativeDriver: false,
          },
        )}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
      />

      <View style={styles.footer}>
        <View style={styles.dotsContainer}>
          {slides.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 20, 10],
              extrapolate: "clamp",
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: "clamp",
            });
            return (
              <Animated.View
                key={i}
                style={[styles.dot, { width: dotWidth, opacity }]}
              />
            );
          })}
        </View>

        <Button
          mode="contained"
          onPress={
            currentIndex === slides.length - 1
              ? handleFinish
              : () => {
                  //@ts-ignore
                  slidesRef.current?.scrollToIndex({ index: currentIndex + 1 });
                }
          }
          style={styles.button}
          textColor={colors.onSecondary}
          contentStyle={{ paddingVertical: 5 }}
        >
          {currentIndex === slides.length - 1 ? "Empezar" : "Siguiente"}
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  slide: {
    width,
    height: height * 0.75, // Occupy top 75%
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white", // White text
    marginBottom: 10,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    color: "rgba(255,255,255,0.8)", // Light white text
    textAlign: "center",
    paddingHorizontal: 20,
  },
  footer: {
    height: height * 0.25,
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    height: 20,
  },
  dot: {
    height: 10,
    borderRadius: 5,
    backgroundColor: "white", // White dots
    marginHorizontal: 5,
  },
  button: {
    backgroundColor: colors.secondary,
    borderRadius: 25,
    elevation: 4,
  },
});

export default PantallaBienvenida;
