<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de FlashPay" />
  <h1>FlashPay</h1>
  <p><b>Prototipo de billetera digital móvil (estilo Yape) con app Expo/React Native y API Node + MySQL.</b></p>
  <img src="https://img.shields.io/badge/estado-prototipo%20%2F%20demo-f59e0b?style=for-the-badge" alt="Estado: prototipo" />
  <img src="https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 54" />
  <img src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native 0.81" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MySQL-mysql2-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="MIT" />
  <img src="https://img.shields.io/badge/tests%20backend-16%20pasan-brightgreen?style=for-the-badge" alt="16 tests del backend pasan" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**FlashPay** es un prototipo académico/demo de billetera digital: la app móvil (Expo + React Native + TypeScript) consume una API Express que guarda usuarios, saldos y movimientos en MySQL. **No es un producto de pagos real**: no hay integración con bancos, pasarelas, redes de tarjetas ni con ningún sistema de QR interbancario; los saldos son números en una tabla local y el "dinero" no sale de tu base de datos.

## 🎬 Vista rápida

Capturas reales de la **versión web** de la app (390 × 844) conectada a la API con una base local y datos de ejemplo. Las fotos que la app carga de sitios externos se ven como **imágenes de relleno**.

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/acceso.png" width="240" alt="Inicio de sesión de FlashPay"><br><sub>Inicio de sesión</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/inicio.png" width="240" alt="Inicio con saldo oculto, accesos, promociones y contactos"><br><sub>Inicio con saldo oculto</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/transferir.png" width="240" alt="Transferencia con número de celular y monto"><br><sub>Transferir por celular</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/historial.png" width="240" alt="Movimientos con buscador y filtros de ingresos y egresos"><br><sub>Movimientos</sub></td>
 </tr>
 <tr>
  <td align="center" valign="top"><img src="docs/screenshots/servicios.png" width="240" alt="Lista de empresas de luz, agua, telefonía e internet"><br><sub>Pago de servicios</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/deposito.png" width="240" alt="Ingreso de dinero con cuatro métodos de pago"><br><sub>Ingresar dinero (simulado)</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/metas.png" width="240" alt="Metas de ahorro con barra de progreso"><br><sub>Metas de ahorro</sub></td>
  <td align="center" valign="top"><img src="docs/screenshots/perfil.png" width="240" alt="Perfil con opciones de cuenta y ayuda"><br><sub>Perfil</sub></td>
 </tr>
</table>

Flujo principal de la app:

```text
Bienvenida (onboarding) -> Login (email + contraseña, o biometría si ya hubo sesión)
  -> Inicio: saldo, movimientos recientes, contactos, notificaciones
     -> Transferir (por teléfono / contacto / QR) -> Comprobante
     -> Recarga de celular · Pago de servicios · Depósito
     -> Metas de ahorro (crear y aportar)
  -> Historial · QR (escanear / cobrar) · Promos · Perfil (editar, seguridad, ayuda, soporte)
```

## ✨ Características

| Característica | Detalle (verificado en código) |
|---|---|
| Login | `POST /auth/login` contra la tabla `Usuarios`; el cliente guarda `userToken` y `userData` en AsyncStorage |
| Biometría | `expo-local-authentication` en `PantallaLogin` y `PantallaSeguridad` |
| Transferencias | `POST /api/transfer` por teléfono, con transacción SQL (descuenta, acredita y registra) |
| Recargas y servicios | `POST /api/topup`, `POST /api/services`; catálogo en `GET /api/services` |
| Depósito | `POST /api/deposit` |
| QR | Genera (`react-native-qrcode-svg`), escanea (`expo-camera`) y resuelve con `GET /api/resolve-qr` |
| Metas de ahorro | `GET/POST /api/metas`, `POST /api/metas/add` |
| Contactos, notificaciones, promos | `GET/POST /api/contacts`, `GET /api/notifications`, `GET /api/promos` |
| Perfil y límites | `POST /api/user/update`, `/user/password`, `GET/POST /api/user/limits` |
| Comprobantes | Vista de comprobante; `expo-print`, `expo-sharing` y `react-native-view-shot` en dependencias |
| Documentación | 8 archivos en `docs/` (instalación, configuración, estructura) |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    subgraph App["App Expo / React Native"]
      V["src/views (pantallas)"] --> N["navigation/AppNavigator (Stack + Tabs)"]
      V --> S["services/api.ts (axios)"]
    end
    S -->|"HTTP JSON :3001"| E["Express: backend/src/index.ts"]
    E --> R["routes: /auth y /api"]
    R --> C["controllers (auth, operations, data, metas, promos, user, home)"]
    C --> P["mysql2 pool (config/db.ts)"]
    P --> DB[("MySQL: FlashPay")]
```

```mermaid
erDiagram
    Usuarios ||--o{ Transacciones : "emisor y receptor"
    Usuarios ||--o{ QR_Pagos : tiene
    Usuarios ||--o{ Metas : ahorra
    Usuarios ||--o{ Contactos : guarda
    Usuarios ||--o{ Notificaciones : recibe
    Usuarios ||--o{ Pagos_Servicios : paga
    Servicios ||--o{ Pagos_Servicios : "se cobra"
```

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 18+ (según `docs/02_INSTALACION.md`) |
| MySQL | Local (Laragon/XAMPP), puerto 3306 |
| Expo Go o emulador | Para probar la app |

```bash
# 1. Base de datos: crear "FlashPay" y ejecutar los scripts de backend/db/ (ver limitaciones)

# 2. Backend
cd backend
npm install
npm run dev          # http://localhost:3001 (PORT configurable en backend/.env)

# 3. App (en otra terminal, raíz del repo)
npm install
npx expo start
```

Verificado: `npm ci` y `npx tsc --noEmit` del backend terminan sin errores. La API y la versión web se probaron con MariaDB 10.11; **no** se probó en un teléfono. Orden de scripts que funcionó: `backend/db/migrations/*.sql`, los seeders `001`, `002`, `003` y `005`, y luego `backend/db/002_promos_migration.sql` y `backend/db/003_metas_migration.sql`. El seeder `004_promos.sql` se omitió: crea `Promociones` sin la columna `activo` que usa la API. Para la versión web hay que instalar además `react-dom` y `react-native-web`. La URL de la API está fija en `src/services/api.ts` como `http://localhost:3001`; para un teléfono físico hay que cambiarla por la IP de tu máquina.

<details>
<summary>Estructura de carpetas</summary>

```text
App.tsx, index.ts          # entrada de la app Expo
src/views/                 # autenticacion, inicio, operaciones, metas, perfil, promociones, soporte, contactos
src/components/            # SuccessReceipt, FadeInView, Skeleton
src/navigation/            # AppNavigator (Stack + Bottom Tabs)
src/services/api.ts        # cliente axios
src/utils/                 # theme, haptics, avatarUtils
backend/src/               # index.ts, config/db.ts, routes/, controllers/
backend/db/                # migrations/, seeders/, sql/init.sql, 002/003 sueltos
docs/                      # documentación previa (01..06, especificaciones)
```

</details>

<details>
<summary>Variables de entorno (backend/.env)</summary>

`PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (por defecto `localhost`, `root`, vacío, `FlashPay`). `backend/.env` ya no se versiona: copia `backend/.env.example` a `backend/.env` y completa los valores.

</details>

## 🧪 Pruebas

El backend tiene tests con Vitest + Supertest (`cd backend && npm test`): hash de contraseñas, JWT, middleware de autenticación y login con hash (base de datos simulada). La app móvil no tiene tests.

## 🔒 Seguridad

Estado real, **no apto para producción**:

- Login con bcrypt (upgrade-on-login para cuentas antiguas en texto plano) y JWT HS256 firmado con `JWT_SECRET` (obligatorio en producción). Todas las rutas `/api` exigen `Authorization: Bearer <token>` y el usuario sale del token, no del cuerpo. Los montos deben ser positivos.
- Sigue pendiente: `cors()` abierto, sin límite de intentos de login, sin revocación de tokens.
- Los usuarios sembrados comparten una contraseña de demostración que funciona y está documentada en `docs/05_CREDENCIALES.md`: úsala solo en desarrollo.
- Positivo: transferencias, recargas y pagos usan transacciones SQL y consultas parametrizadas.

## 🚧 Lo que todavía no existe

- Integración bancaria, pasarela de pagos, QR interoperable o cualquier movimiento de dinero real.
- Registro de usuarios: el enlace "Regístrate aquí" apunta a una pantalla que no existe en la navegación.
- Sin tests de la app, sin CI, sin despliegue.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Para errores o ideas, abre un [issue](../../issues/new). Para cambios de código, haz un fork, crea una rama y envía un pull request explicando qué cambia y cómo lo probaste.

## 📄 Licencia

[MIT](LICENSE).

<div align="center"><sub>Hecho por Luiss2080 · FlashPay, prototipo de billetera digital</sub></div>
