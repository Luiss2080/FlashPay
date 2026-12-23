import React, { createContext, forwardRef, useContext } from "react";
import { StyleSheet, Text as RNText, TextProps, TextStyle } from "react-native";

import { useTema } from "../../ui/tema";
import { escalar, medidasDeClase } from "../../ui/escalaTexto";

/** true dentro de otro Text: el anidado hereda el tamaño del padre si no pone uno. */
const DentroDeTexto = createContext(false);

type Props = TextProps & { className?: string };

/**
 * Text de la app: igual que el de React Native, pero aplica el tamaño de texto
 * elegido en Preferencias (y el escalado por ancho) a lo que diga su className o su style.
 * Todas las pantallas lo importan en lugar del Text de react-native.
 */
export const Text = forwardRef<RNText, Props>(function Text({ className, style, children, ...resto }, ref) {
  const { escala } = useTema();
  const anidado = useContext(DentroDeTexto);
  let extra: TextStyle | undefined;
  if (escala !== 1) {
    const plano = (StyleSheet.flatten(style) || {}) as TextStyle;
    const deClase = medidasDeClase(className);
    const tamano = plano.fontSize ?? deClase.fontSize ?? (anidado ? undefined : 14);
    const linea = plano.lineHeight ?? deClase.lineHeight;
    if (tamano !== undefined) extra = { fontSize: escalar(tamano, escala) };
    if (linea !== undefined) extra = { ...extra, lineHeight: escalar(linea, escala) };
  }
  return (
    <RNText ref={ref} className={className} style={extra ? [style, extra] : style} {...resto}>
      {anidado ? children : <DentroDeTexto.Provider value>{children}</DentroDeTexto.Provider>}
    </RNText>
  );
});
