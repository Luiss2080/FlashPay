import React from "react";
import { RefreshControlProps, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { espacios } from "../../ui/tokens";

type Props = {
  /** La cabecera (normalmente un EncabezadoApp). */
  encabezado: React.ReactNode;
  children: React.ReactNode;
  /** Cuánto sube el contenido sobre la cabecera; igual al `solape` del EncabezadoApp. */
  solape?: number;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  /** Zona fija abajo (por ejemplo el botón Guardar). */
  pie?: React.ReactNode;
  /** La pantalla va dentro de las pestañas: la barra ya cubre el área segura de abajo. */
  conBarraInferior?: boolean;
  /** Formularios: ancho máximo menor (720) en tablet. */
  angosta?: boolean;
};

/**
 * Marco común: fondo claro, cabecera de marca y contenido que se monta encima con scroll.
 * En tablet el contenido se centra con un ancho máximo (960, o 720 si es angosta).
 */
export function Pantalla({ encabezado, children, solape = 28, refreshControl, pie, conBarraInferior, angosta }: Props) {
  const { bottom } = useSafeAreaInsets();
  const ancho = angosta ? "max-w-formulario" : "max-w-contenido";
  return (
    <View className="flex-1 bg-fondo">
      {encabezado}
      {/* El margen va en una vista envolvente: en web, el ScrollView aplica su marginTop
          también al contenido, que quedaba recortado arriba. zIndex: en web, las capas
          absolutas de la cabecera se pintaban encima del contenido que la solapa. */}
      <View className="z-[1] flex-1" style={{ marginTop: -solape }}>
        <ScrollView
          className="z-[1] flex-1"
          contentContainerClassName={`w-full ${ancho} self-center gap-5 px-5`}
          contentContainerStyle={{ paddingBottom: espacios.xxl + (pie || conBarraInferior ? 0 : bottom) }}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
      {pie ? (
        <View className="rounded-t-tarjeta bg-superficie px-5 pt-3" style={{ paddingBottom: bottom + espacios.m }}>
          <View className={`w-full ${ancho} self-center`}>{pie}</View>
        </View>
      ) : null}
    </View>
  );
}
