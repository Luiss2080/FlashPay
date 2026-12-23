import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform, useColorScheme, useWindowDimensions, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme as esquemaNativewind, vars } from "nativewind";

import { PALETAS, Tema, variablesDe } from "./paletas";
import { factorAncho, factorTamano } from "./escalaTexto";

import { Ajustes, AJUSTES_POR_DEFECTO as POR_DEFECTO, leerAjustes, temaEfectivo } from "./ajustesApariencia";

export type { Apariencia, Ajustes } from "./ajustesApariencia";
export { leerAjustes, temaEfectivo };

const CLAVE = "ajustesApariencia";

type Valor = {
  tema: Tema;
  oscuro: boolean;
  /** Colores en hex del tema actual (para íconos y props que no aceptan className). */
  paleta: (typeof PALETAS)["claro"];
  ajustes: Ajustes;
  /** Factor del texto: tamaño elegido × escalado por ancho. */
  escala: number;
  cambiar: (cambios: Partial<Ajustes>) => void;
};

const Contexto = createContext<Valor>({
  tema: "claro",
  oscuro: false,
  paleta: PALETAS.claro,
  ajustes: POR_DEFECTO,
  escala: 1,
  cambiar: () => undefined,
});

const VARIABLES = { claro: vars(variablesDe("claro")), oscuro: vars(variablesDe("oscuro")) };

/**
 * Aplica el tema y el tamaño de texto a toda la app. En web pone las variables y la
 * clase `dark` en <html> (así también las ven los modales, que se montan fuera del
 * árbol); en el teléfono las pasa con `vars()` a una vista raíz.
 */
export function TemaProvider({ children }: { children: React.ReactNode }) {
  const sistema = useColorScheme();
  const { width } = useWindowDimensions();
  const [ajustes, setAjustes] = useState<Ajustes>(POR_DEFECTO);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((t) => setAjustes(leerAjustes(t)))
      .catch(() => undefined);
  }, []);

  const tema = temaEfectivo(ajustes.apariencia, sistema);

  useEffect(() => {
    try {
      esquemaNativewind.set(tema === "oscuro" ? "dark" : "light");
    } catch {
      // Sin darkMode «class» NativeWind no deja fijarlo; las variables siguen funcionando.
    }
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const raiz = document.documentElement;
      for (const [k, v] of Object.entries(variablesDe(tema))) raiz.style.setProperty(k, v);
      raiz.classList.toggle("dark", tema === "oscuro");
      raiz.style.colorScheme = tema === "oscuro" ? "dark" : "light";
      document.body.style.backgroundColor = PALETAS[tema].fondo;
    }
  }, [tema]);

  const cambiar = useCallback((cambios: Partial<Ajustes>) => {
    setAjustes((antes) => {
      const nuevos = { ...antes, ...cambios };
      AsyncStorage.setItem(CLAVE, JSON.stringify(nuevos)).catch(() => undefined);
      return nuevos;
    });
  }, []);

  const valor = useMemo<Valor>(
    () => ({
      tema,
      oscuro: tema === "oscuro",
      paleta: PALETAS[tema],
      ajustes,
      escala: Math.round(factorTamano(ajustes.tamano) * factorAncho(width) * 100) / 100,
      cambiar,
    }),
    [tema, ajustes, width, cambiar],
  );

  return (
    <Contexto.Provider value={valor}>
      <View className="flex-1 bg-fondo" style={VARIABLES[tema]}>
        {children}
      </View>
    </Contexto.Provider>
  );
}

export const useTema = () => useContext(Contexto);
