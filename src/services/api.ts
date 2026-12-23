import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * URL del backend. Se configura con EXPO_PUBLIC_API_URL (en .env o al arrancar):
 * - Web o emulador iOS: http://localhost:3001 (valor por defecto)
 * - Emulador Android: http://10.0.2.2:3001
 * - Teléfono real: http://<IP de tu computadora>:3001
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001").replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Adjunta el JWT guardado al iniciar sesión; el backend toma el usuario del token.
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("userToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Qué hacer cuando el servidor dice que la sesión ya no vale (lo registra el navegador). */
let alVencerSesion: (() => void) | null = null;
export const registrarSesionVencida = (fn: (() => void) | null) => {
  alVencerSesion = fn;
};

/** true si un 401 significa «tu sesión venció» (rutas /api con token; no el login). */
export const esSesionVencida = (status: number | undefined, url: string | undefined, conToken: boolean) =>
  status === 401 && conToken && !!url && !/\/auth\//.test(url);

// Token vencido (12 h) o inválido: se borra la sesión y se vuelve al ingreso con un aviso.
let avisando = false;
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const conToken = !!error?.config?.headers?.Authorization;
    if (esSesionVencida(error?.response?.status, error?.config?.url, conToken) && !avisando) {
      avisando = true;
      await AsyncStorage.multiRemove(["userToken", "userData"]).catch(() => undefined);
      alVencerSesion?.();
      setTimeout(() => (avisando = false), 1500);
    }
    return Promise.reject(error);
  },
);

export default api;
