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

export default api;
