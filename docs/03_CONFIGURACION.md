# 03. Configuración y puertos

## Puertos

| Servicio | Puerto | Descripción |
| --- | --- | --- |
| App (Expo web) | `8082` | `npx expo start --web --port 8082` (Metro usa 8081 por defecto) |
| Backend (API) | `3001` | Servidor Express (API REST) |
| Base de datos | `3306` | MySQL |

## Variables del backend (`backend/.env`)

```env
PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=flashpay
JWT_SECRET=          # obligatorio en producción
CORS_ORIGINS=        # orígenes web permitidos en producción, separados por coma
TRUST_PROXY=         # p. ej. 1 si va detrás de Nginx (para la IP real del freno de intentos)
```

En desarrollo, CORS acepta `localhost` y la red local (192.168.x.x, 10.x.x.x). Con `NODE_ENV=production` el código de recuperación nunca viaja en la respuesta.

## Variable de la app

`EXPO_PUBLIC_API_URL` (por defecto `http://localhost:3001`; emulador Android `http://10.0.2.2:3001`; teléfono real `http://<IP de tu computadora>:3001`).
