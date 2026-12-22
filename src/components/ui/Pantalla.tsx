import React from "react";
import { RefreshControlProps, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { espacios, neutros } from "../../ui/tokens";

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
};

/** Marco común: fondo claro, cabecera de marca y contenido que se monta encima con scroll. */
export function Pantalla({ encabezado, children, solape = 28, refreshControl, pie, conBarraInferior }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={estilos.raiz}>
      {encabezado}
      {/* El margen va en una vista envolvente: en web, el ScrollView aplica su marginTop
          también al contenido, que quedaba recortado arriba. */}
      <View style={[estilos.scroll, { marginTop: -solape }]}>
        <ScrollView
          style={estilos.scroll}
          contentContainerStyle={[
            estilos.contenido,
            { paddingBottom: espacios.xxl + (pie || conBarraInferior ? 0 : bottom) },
          ]}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
      {pie ? <View style={[estilos.pie, { paddingBottom: bottom + espacios.m }]}>{pie}</View> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: neutros.fondoClaro },
  // zIndex: en web, las capas absolutas de la cabecera se pintaban encima del contenido que la solapa.
  scroll: { flex: 1, zIndex: 1 },
  contenido: { paddingHorizontal: espacios.xl, gap: espacios.xl },
  pie: {
    paddingHorizontal: espacios.xl,
    paddingTop: espacios.m,
    backgroundColor: neutros.blanco,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
});
