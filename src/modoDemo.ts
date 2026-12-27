/**
 * Datos y cuentas de demostración: en desarrollo, o en una exportación web hecha con EXPO_PUBLIC_DEMO=1
 * (para mostrar la app sin servidor de desarrollo). En la app publicada normal no aparecen.
 */
export const MODO_DEMO = __DEV__ || process.env.EXPO_PUBLIC_DEMO === '1';
