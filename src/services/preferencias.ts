import AsyncStorage from "@react-native-async-storage/async-storage";

import api from "./api";

/** Preferencias de la cuenta guardadas en el backend (tabla PreferenciasUsuario). */
export type Preferencias = {
  avisos_movimientos: boolean;
  avisos_promos: boolean;
  avisos_seguridad: boolean;
  ocultar_saldo: boolean;
  limite_envio_diario: number;
  limite_servicios_diario: number;
  pagos_pausados: boolean;
};

const CLAVE = "preferenciasCuenta";

/** Lee del backend y deja una copia local para abrir rápido (y sin conexión). */
export async function leerPreferencias(): Promise<Preferencias | null> {
  try {
    const r = await api.get("/api/user/preferences");
    if (r.data.status === "success") {
      await AsyncStorage.setItem(CLAVE, JSON.stringify(r.data.preferencias));
      return r.data.preferencias;
    }
  } catch {
    // Sin conexión: se usa la última copia.
  }
  const copia = await AsyncStorage.getItem(CLAVE);
  return copia ? JSON.parse(copia) : null;
}

/** Guarda solo los campos cambiados; devuelve las preferencias completas o lanza el mensaje del backend. */
export async function guardarPreferencias(cambios: Partial<Preferencias>): Promise<Preferencias> {
  try {
    const r = await api.put("/api/user/preferences", cambios);
    await AsyncStorage.setItem(CLAVE, JSON.stringify(r.data.preferencias));
    return r.data.preferencias;
  } catch (e: any) {
    throw new Error(e?.response?.data?.message || "No pudimos guardar el cambio. Revisa tu conexión.");
  }
}
