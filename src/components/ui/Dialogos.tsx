import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";

import { DialogoApp } from "./DialogoApp";
import { HojaApp, OpcionHojaDatos } from "./HojaApp";
import { DatosToast, Toast } from "./Toast";

type Icono = keyof typeof Ionicons.glyphMap;
type Tipo = "info" | "exito" | "error" | "aviso";

const ICONOS: Record<Tipo, Icono> = {
  info: "information-circle-outline",
  exito: "checkmark-circle-outline",
  error: "alert-circle-outline",
  aviso: "warning-outline",
};

type Aviso = { titulo: string; mensaje?: string; tipo?: Tipo; icono?: Icono; textoAceptar?: string };
type Confirmacion = Aviso & { textoCancelar?: string };

type Api = {
  /** Muestra un diálogo con un botón; la promesa se cumple al cerrarlo. */
  avisar: (a: Aviso) => Promise<void>;
  /** Pregunta y devuelve true si el usuario acepta. */
  confirmar: (c: Confirmacion) => Promise<boolean>;
  /** Abre una hoja inferior con opciones. */
  opciones: (titulo: string, opciones: OpcionHojaDatos[]) => void;
  /** Aviso breve abajo, con acción opcional como «Deshacer». */
  toast: (t: DatosToast) => void;
};

const Contexto = createContext<Api | null>(null);

type Estado = (Confirmacion & { conCancelar: boolean }) | null;

/** Proveedor de los diálogos y hojas de la app; va una vez en App.tsx. */
export function DialogosProvider({ children }: { children: React.ReactNode }) {
  const [dialogo, setDialogo] = useState<Estado>(null);
  const [hoja, setHoja] = useState<{ titulo: string; opciones: OpcionHojaDatos[] } | null>(null);
  const [aviso, setAviso] = useState<(DatosToast & { id: number }) | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const abrir = useCallback((d: Confirmacion, conCancelar: boolean) => {
    resolver.current?.(false);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setDialogo({ ...d, conCancelar });
    });
  }, []);

  const cerrar = (valor: boolean) => {
    const r = resolver.current;
    resolver.current = null;
    setDialogo(null);
    r?.(valor);
  };

  const api = useMemo<Api>(
    () => ({
      avisar: (a) => abrir(a, false).then(() => undefined),
      confirmar: (c) => abrir(c, true),
      opciones: (titulo, opciones) => setHoja({ titulo, opciones }),
      toast: (t) => setAviso({ ...t, id: Date.now() }),
    }),
    [abrir],
  );

  return (
    <Contexto.Provider value={api}>
      {children}
      <DialogoApp
        visible={!!dialogo}
        titulo={dialogo?.titulo ?? ""}
        mensaje={dialogo?.mensaje}
        icono={dialogo?.icono ?? ICONOS[dialogo?.tipo ?? "info"]}
        textoAceptar={dialogo?.textoAceptar ?? "Aceptar"}
        onAceptar={() => cerrar(true)}
        textoCancelar={dialogo?.conCancelar ? dialogo.textoCancelar ?? "Cancelar" : undefined}
        onCancelar={dialogo?.conCancelar ? () => cerrar(false) : undefined}
      />
      <HojaApp
        visible={!!hoja}
        titulo={hoja?.titulo ?? ""}
        opciones={hoja?.opciones ?? []}
        onCerrar={() => setHoja(null)}
      />
      <Toast toast={aviso} onCerrar={() => setAviso(null)} />
    </Contexto.Provider>
  );
}

/** Acceso a avisar, confirmar y opciones desde cualquier pantalla. */
export function useDialogos(): Api {
  const api = useContext(Contexto);
  if (!api) throw new Error("useDialogos necesita DialogosProvider en App.tsx");
  return api;
}
