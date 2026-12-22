import React, { useState } from "react";
import { Image, ImageProps, ImageSourcePropType, StyleProp, View, ViewStyle } from "react-native";

type Props = Omit<ImageProps, "source" | "style"> & {
  source: ImageSourcePropType;
  /** Ancho ÷ alto de la imagen (por ejemplo 1536 / 977). */
  proporcion: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Imagen que ocupa todo el ancho de su contenedor con la proporción indicada.
 *
 * Mide el ancho con onLayout y le da a la imagen medidas en números: en Android,
 * dentro de un ScrollView, `width: "100%"` + `aspectRatio` se ignora y la imagen
 * se dibuja a su tamaño original (1536 px), mucho más grande que la pantalla.
 */
export function ImagenAncha({ source, proporcion, style, resizeMode = "cover", ...resto }: Props) {
  const [ancho, setAncho] = useState(0);
  return (
    <View style={[{ width: "100%" }, style]} onLayout={(e) => setAncho(Math.round(e.nativeEvent.layout.width))}>
      {ancho > 0 ? (
        <Image source={source} resizeMode={resizeMode} style={{ width: ancho, height: Math.round(ancho / proporcion) }} {...resto} />
      ) : (
        <View style={{ aspectRatio: proporcion }} />
      )}
    </View>
  );
}
