import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform, useColorScheme, useWindowDimensions, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme as esquemaNativewind, vars } from "nativewind";

import { PALETAS, Tema, variablesDe } from "./paletas";
import { TamanoTexto, factorAncho, factorTamano } from "./escalaTexto";

export type Apariencia = "sistema" | "claro" | "oscuro";
export type Ajustes = { apariencia: Apariencia; tamano: TamanoTexto };

const CLAVE = "ajustesApariencia";
const POR_DEFECTO: Ajustes = { apariencia: "sistema", tamano: "normal" };

/** Lee los ajustes guardados, con valores por defecto si faltan o están dañados. */
export function leerAjustes(texto: string | null): Ajustes {
  try {
    const a = texto ? JSON.parse(texto) : {};
    return {
      apariencia: ["sistema", "claro", "oscuro"].includes(a?.apariencia) ? a.apariencia : POR_DEFECTO.apariencia,
      tamano: ["normal", "grande", "muy-grande"].includes(a?.tamano) ? a.tamano : POR_DEFECTO.tamano,
    };
  } catch {
    return POR_DEFECTO;
  }
}

/** El tema que se ve: el elegido, o el del sistema si eligió «Sistema». */
export const temaEfectivo = (apariencia: Apariencia, sistema: string | null | undefined): Tema =>
  apariencia === "sistema" ? (sistema === "dark" ? "oscuro" : "claro") : apariencia;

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
