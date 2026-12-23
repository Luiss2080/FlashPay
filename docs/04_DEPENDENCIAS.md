# 04. Dependencias principales

## App

- `nativewind` + `tailwindcss`: estilos con `className` y tema claro/oscuro por variables.
- `@react-navigation/*`: navegación (Stack + pestañas propias).
- `axios`: peticiones HTTP con el JWT y el manejo de sesión vencida.
- `expo-camera`: escanear QR; `react-native-qrcode-svg`: generar QR.
- `react-native-svg`: degradados, gráficos e íconos de marca.
- `expo-local-authentication`, `expo-haptics`, `expo-image-picker`, `expo-clipboard`, `expo-print`, `expo-sharing`.
- Desarrollo: `typescript`, `eslint` + `eslint-config-expo`, `tsx` (pruebas con `node --test`).

## Backend

- `express`, `body-parser`, `cors` (con lista de orígenes), `dotenv`.
- `mysql2`: pool y transacciones.
- `bcryptjs`, `jsonwebtoken`.
- Desarrollo: `vitest`, `supertest`, `ts-node`, `nodemon`.
