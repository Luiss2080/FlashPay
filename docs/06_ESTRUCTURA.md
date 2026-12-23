# 06. Estructura de directorios

## Raíz

- `App.tsx`, `index.ts`: entrada de la app (TemaProvider, diálogos y navegación).
- `tailwind.config.js`, `global.css`: tokens y colores del tema (variables).
- `src/`: código de la app. `backend/`: API. `docs/`: documentación y capturas.

## App (`src/`)

- `views/`: pantallas por módulo (autenticación, inicio, operaciones, metas, perfil, promociones, soporte, contactos, estadísticas).
- `components/ui/`: sistema de diseño (Pantalla, Hoja, EncabezadoApp, Campo, Texto, SelectorTarjetas…).
- `navigation/`: rutas (Stack + pestañas) y manejo de la sesión vencida.
- `services/`: `api.ts`, `preferencias.ts`, `sesion.ts`.
- `ui/`: `tokens`, `paletas`, `tema`, `escalaTexto`, `ajustesApariencia`, `responsive`, `imagenes`.
- `utils/`: formatos, validaciones (tarjeta, contraseña, montos), recargas, QR, hápticos.
- `__tests__/`: pruebas de la lógica de la app.

## Backend (`backend/`)

- `src/controllers/`: lógica (auth, recuperar, operaciones, recargas, metas, datos, usuario, preferencias, soporte, notificaciones, estadísticas).
- `src/routes/`: `/auth` y `/api` (con JWT). `src/utils/`: montos, auth, intentos, preferencias, reglas de contraseña.
- `src/db/`: aplicador de migraciones. `src/scripts/`: `acreditarRecarga.ts`.
- `db/migrations/` (001–011), `db/seeders/`. `tests/`: pruebas con Vitest.
