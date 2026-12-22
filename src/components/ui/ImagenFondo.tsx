import React, { useState } from "react";
import { Image, ImageProps, ImageSourcePropType, StyleSheet, View } from "react-native";

type Props = Omit<ImageProps, "source" | "style"> & {
  source: ImageSourcePropType;
};

/**
 * Imagen que cubre todo su contenedor (equivale a absoluteFill).
 *
 * Mide el contenedor con onLayout y le da a la imagen medidas en números: en
 * Android, una imagen grande con `StyleSheet.absoluteFill` se dibuja a su tamaño
 * original y solo se ve una esquina.
 */
export function ImagenFondo({ source, resizeMode = "cover", ...resto }: Props) {
  const [medida, setMedida] = useState({ ancho: 0, alto: 0 });
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setMedida({ ancho: Math.round(width), alto: Math.round(height) });
      }}
    >
      {medida.ancho > 0 ? (
        <Image source={source} resizeMode={resizeMode} style={{ width: medida.ancho, height: medida.alto }} {...resto} />
      ) : null}
    </View>
  );
}
