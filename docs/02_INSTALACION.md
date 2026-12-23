# 02. Instalación y ejecución

## Requisitos previos

- Node.js 18 o más (probado con 24)
- MySQL (Laragon o XAMPP), puerto 3306
- Navegador (Expo web) o Expo Go / emulador

## Pasos

1. **Base de datos:** crea la base `flashpay`. El backend aplica solo las migraciones pendientes de `backend/db/migrations` al arrancar (o con `cd backend && npm run migrate`). Los datos de ejemplo están en `backend/db/seeders`.

2. **Backend:**

   ```bash
   cd backend
   cp .env.example .env   # completa JWT_SECRET y la base
   npm install
   npm run dev            # http://localhost:3001
   ```

3. **App** (en otra terminal, en la raíz):

   ```bash
   npm install
   npx expo start --web --port 8082   # o npx expo start para Expo Go
   ```

4. **Comprobar:** `npm test`, `npm run typecheck`, `npm run lint` y `cd backend && npm test`.

5. **Confirmar una recarga pendiente** (código de pago o voucher): `cd backend && npm run acreditar -- 12345678` o `npm run acreditar -- id 15 [rechazar]`.
