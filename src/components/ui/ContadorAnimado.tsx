import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, TextProps } from "react-native";
import { Text } from "./Texto";

import { soles } from "../../utils/formato";
import { useReducirMovimiento } from "./movimiento";

type Props = Omit<TextProps, "children"> & {
  valor: number;
  /** Cómo se escribe el número; por defecto en soles. */
  formato?: (n: number) => string;
  duracion?: number;
  className?: string;
};

/** Monto que sube contando desde el valor anterior hasta el nuevo (como los totales de CrucePass). */
export function ContadorAnimado({ valor, formato = soles, duracion = 900, className, ...resto }: Props) {
  const reducir = useReducirMovimiento();
  const anim = useRef(new Animated.Value(0)).current;
  const [mostrado, setMostrado] = useState(reducir ? valor : 0);
  const desde = useRef(0);

  useEffect(() => {
    if (reducir) {
      setMostrado(valor);
      desde.current = valor;
      return;
    }
    const inicio = desde.current;
    anim.setValue(0);
    const id = anim.addListener(({ value }) => setMostrado(inicio + (valor - inicio) * value));
    const a = Animated.timing(anim, { toValue: 1, duration: duracion, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start(() => {
      desde.current = valor;
      setMostrado(valor);
    });
    return () => {
      a.stop();
      anim.removeListener(id);
    };
  }, [valor, reducir, duracion, anim]);

  return (
    <Text className={className} accessibilityLabel={formato(valor)} {...resto}>
      {formato(mostrado)}
    </Text>
  );
}
