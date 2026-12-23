# Especificaciones técnicas - FlashPay

> Revisado en la tercera vuelta (auditoría en [AUDITORIA.md](AUDITORIA.md)). Cada punto dice dónde está en el código.

## Visión general

FlashPay es un prototipo de billetera digital con marca propia para transferencias, cobros con QR, pagos de servicios y finanzas personales. Prioriza una experiencia fluida (animaciones que respetan «reducir movimiento»), accesibilidad y montos siempre calculados en el servidor.

## Stack

### App

- React Native 0.81 con Expo SDK 54 y TypeScript.
- Estilos con **NativeWind 4** (Tailwind): `tailwind.config.js` con los tokens de CrucePass y colores por variables para el tema claro/oscuro (`src/ui/paletas.ts`, `src/ui/tema.tsx`).
- Íconos vectoriales `@expo/vector-icons` y `react-native-svg`; sin emojis.
- Navegación: React Navigation 7 (Stack + pestañas propias `BarraInferior`); enlaces `flashpay://` en el teléfono.
- Estado con hooks y `AsyncStorage` (sesión, copia de preferencias, tema y tamaño del texto).
- `react-native-paper` solo aporta el `Provider`; los componentes son propios (`src/components/ui`).

### Backend

- Node.js + Express + TypeScript, MySQL con `mysql2` (pool y transacciones).
- Controladores en `backend/src/controllers`, rutas en `backend/src/routes`, migraciones idempotentes en `backend/db/migrations` (aplicadas al arrancar con candado).

## Funcionalidades

### 1. Autenticación y seguridad

- Login con bcrypt y JWT (12 h); freno de 5 intentos por correo y 20 por IP cada 15 min (`utils/intentos.ts`).
- Registro con reglas de contraseña iguales en app y servidor.
- Recuperar contraseña con código de 6 dígitos (HMAC, 15 min, 5 intentos, uno por minuto): `controllers/recuperarController.ts`, `PantallaRecuperarClave`.
- Sesión vencida: un 401 en `/api` borra la sesión y vuelve al ingreso (`services/api.ts`).
- Biometría (`expo-local-authentication`) si la persona la activó y hay sesión guardada.
- «Ocultar saldo al abrir», límites diarios y «Pausar pagos», guardados en la base y aplicados por el servidor.

### 2. Operaciones

- **Transferencias:** por número o contacto, con transacción que bloquea las dos cuentas en orden de id (`FOR UPDATE`).
- **Recarga de celular** y **pago de servicios** (empresa validada contra el catálogo, código de cliente de 4 a 30 caracteres).
- **Agregar saldo:** tarjeta (tope S/ 2 000 por vez y S/ 5 000 al día; los datos de la tarjeta no salen del teléfono), código de pago de 8 dígitos generado por el servidor, voucher con foto y depósito con agente. Los dos del medio quedan «en espera» (`RecargasPendientes`) y se confirman con `npm run acreditar`.
- **QR:** escanear para pagar (`expo-camera`) y generar QR de cobro con monto opcional (`react-native-qrcode-svg`).
- Máximo S/ 100 000 por operación; comprobante con número de operación real y PDF para compartir.

### 3. Gestión y personalización

- Metas de ahorro (abonar sin pasar del objetivo, retirar, eliminar devolviendo lo ahorrado).
- Estadísticas por mes y categoría; historial completo con filtros; notificaciones; contactos frecuentes; reclamos con seguimiento.
- **Tema Claro / Oscuro / Sistema** y **tamaño del texto** (Normal, Grande, Muy grande) en Preferencias.

### 4. Experiencia de usuario

- Animaciones `Aparece` y `Pulsa`, hojas con resorte, toast con «Deshacer», contadores y gráficos que crecen, esqueletos con brillo.
- Hápticos (`expo-haptics`).
- Responsive: desde 768 px el contenido va centrado y las listas en 2 columnas.

## Base de datos

Esquema en `backend/db/migrations` (001 a 010) y en los scripts sueltos `backend/db/002_promos_migration.sql` y `003_metas_migration.sql`:

- `Usuarios`, `Transacciones`, `QR_Pagos`, `Servicios`, `Contactos`, `Notificaciones`, `Metas`, `Promociones`, `Pagos_Servicios`.
- `TicketsSoporte` (reclamos con seguimiento), `PreferenciasUsuario` (avisos, límites, pausa).
- `RecargasPendientes` (código de pago y voucher en espera), `RecuperacionesClave` (hash del código, vencimiento e intentos).
- `SolicitudesClave` (pedidos antiguos de recuperación, ya sin uso) y `MigracionesAplicadas`.

## Calidad

- `npm test` (app, node --test), `cd backend && npm test` (Vitest + Supertest), `npm run typecheck`, `npm run lint` (ESLint de Expo).
