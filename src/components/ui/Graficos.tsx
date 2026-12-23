import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, LayoutChangeEvent, Pressable, View } from "react-native";
import { Text } from "./Texto";
import Svg, { Circle, G } from "react-native-svg";

import { useReducirMovimiento } from "./movimiento";
import { useTema } from "../../ui/tema";

/** Colores de las categorías del gráfico, en el orden de la paleta de marca. */
export const COLORES_GRAFICO = ["#7C3AED", "#F59E0B", "#0EA5E9", "#10B981", "#EC4899", "#64748B"];

/** Valor de 0 a 1 que crece al montar el gráfico (o queda en 1 con reducir movimiento). */
function useCrecer(clave: unknown, duracion = 900) {
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(reducir ? 1 : 0)).current;
  useEffect(() => {
    if (reducir) {
      anim.setValue(1);
      return;
    }
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: duracion, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [clave, reducir, anim, duracion]);
  return anim;
}

export type Barra = { etiqueta: string; valor: number; valor2?: number };

type BarrasProps = {
  datos: Barra[];
  alto?: number;
  /** Índice resaltado (por ejemplo el mes elegido). */
  activa?: number;
  onTocar?: (i: number) => void;
  colores?: [string, string];
  formato?: (n: number) => string;
};

/**
 * Barras agrupadas (gastos e ingresos por mes) que crecen desde abajo al aparecer.
 * Cada grupo se puede tocar para elegirlo.
 */
export function GraficoBarras({ datos, alto = 160, activa, onTocar, colores = ["#7C3AED", "#F59E0B"], formato }: BarrasProps) {
  const crecer = useCrecer(datos.map((d) => `${d.valor}-${d.valor2}`).join("|"));
  const max = Math.max(1, ...datos.flatMap((d) => [d.valor, d.valor2 ?? 0]));
  const doble = datos.some((d) => d.valor2 !== undefined);
  return (
    <View className="flex-row items-end justify-between" style={{ height: alto + 28 }} accessibilityRole="image">
      {datos.map((d, i) => {
        const elegida = activa === i;
        const etiqueta = `${d.etiqueta}: ${formato ? formato(d.valor) : d.valor}${
          d.valor2 !== undefined ? `, ingresos ${formato ? formato(d.valor2) : d.valor2}` : ""
        }`;
        return (
          <Pressable
            key={d.etiqueta + i}
            className="flex-1 items-center"
            disabled={!onTocar}
            accessibilityRole={onTocar ? "button" : "text"}
            accessibilityState={onTocar ? { selected: elegida } : undefined}
            accessibilityLabel={etiqueta}
            onPress={onTocar ? () => onTocar(i) : undefined}
          >
            <View className="flex-row items-end gap-1" style={{ height: alto }}>
              {[d.valor, ...(doble ? [d.valor2 ?? 0] : [])].map((v, j) => (
                <Animated.View
                  key={j}
                  style={{
                    width: doble ? 12 : 22,
                    borderRadius: 6,
                    backgroundColor: colores[j],
                    opacity: activa === undefined || elegida ? 1 : 0.35,
                    height: crecer.interpolate({ inputRange: [0, 1], outputRange: [2, Math.max(2, (v / max) * alto)] }),
                  }}
                />
              ))}
            </View>
            <Text className={`mt-2 text-[12px] ${elegida ? "font-extrabold text-marca" : "text-gris"}`}>{d.etiqueta}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const CirculoAnimado = Animated.createAnimatedComponent(Circle);

type Porcion = { etiqueta: string; valor: number; color?: string };

type DonaProps = {
  datos: Porcion[];
  tamano?: number;
  grosor?: number;
  /** Texto grande al centro (por ejemplo el total). */
  centro?: string;
  subcentro?: string;
};

/** Dona por categorías: cada porción se dibuja girando desde arriba al aparecer. */
export function GraficoDona({ datos, tamano = 180, grosor = 22, centro, subcentro }: DonaProps) {
  const { paleta } = useTema();
  const crecer = useCrecer(datos.map((d) => d.valor).join("|"), 1100);
  const radio = (tamano - grosor) / 2;
  const perimetro = 2 * Math.PI * radio;
  const total = datos.reduce((s, d) => s + d.valor, 0) || 1;
  let acumulado = 0;
  return (
    <View
      style={{ width: tamano, height: tamano }}
      className="items-center justify-center"
      accessible
      accessibilityRole="image"
      accessibilityLabel={datos.map((d) => `${d.etiqueta} ${Math.round((d.valor / total) * 100)} %`).join(", ")}
    >
      <Svg width={tamano} height={tamano} style={{ position: "absolute" }}>
        <Circle cx={tamano / 2} cy={tamano / 2} r={radio} stroke={paleta.linea} strokeWidth={grosor} fill="none" />
        <G transform={`rotate(-90 ${tamano / 2} ${tamano / 2})`}>
          {datos.map((d, i) => {
            const largo = (d.valor / total) * perimetro;
            const inicio = acumulado;
            acumulado += largo;
            return (
              <CirculoAnimado
                key={d.etiqueta + i}
                cx={tamano / 2}
                cy={tamano / 2}
                r={radio}
                stroke={d.color ?? COLORES_GRAFICO[i % COLORES_GRAFICO.length]}
                strokeWidth={grosor}
                fill="none"
                strokeDasharray={`${Math.max(0, largo - 2)} ${perimetro}`}
                strokeDashoffset={crecer.interpolate({ inputRange: [0, 1], outputRange: [0, -inicio] }) as any}
                opacity={crecer as any}
              />
            );
          })}
        </G>
      </Svg>
      {centro ? <Text className="text-[20px] font-extrabold text-tinta">{centro}</Text> : null}
      {subcentro ? <Text className="text-[12px] text-gris">{subcentro}</Text> : null}
    </View>
  );
}

/** Barra de progreso horizontal que se llena al aparecer (porcentaje de cada categoría). */
export function BarraProgreso({ fraccion, color = "#7C3AED" }: { fraccion: number; color?: string }) {
  const crecer = useCrecer(fraccion);
  const [ancho, setAncho] = useState(0);
  return (
    <View className="h-2 overflow-hidden rounded-full bg-linea/60" onLayout={(e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)}>
      <Animated.View
        style={{
          height: "100%",
          borderRadius: 999,
          backgroundColor: color,
          width: crecer.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, Math.min(1, fraccion)) * ancho] }),
        }}
      />
    </View>
  );
}
