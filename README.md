<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de FlashPay" />
  <h1>FlashPay</h1>
  <p><b>Prototipo de billetera digital móvil con app Expo/React Native y API Node + MySQL.</b></p>
  <img src="https://img.shields.io/badge/estado-prototipo%20%2F%20demo-f59e0b?style=for-the-badge" alt="Estado: prototipo" />
  <img src="https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 54" />
  <img src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native 0.81" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MySQL-mysql2-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="MIT" />
  <img src="https://img.shields.io/badge/tests-104%20backend%20%2B%2017%20app-15803D?style=for-the-badge" alt="104 pruebas del backend y 17 de la app, todas en verde" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/FlashPay?style=for-the-badge" alt="Último commit" />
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

<p align="center">
  <img src="docs/capturas/app/tablet-claro-01-inicio.png" width="85%" alt="Inicio de FlashPay con la tarjeta de saldo, el botón Pagar con QR, accesos rápidos a Enviar, Cobrar, Recargar y Servicios, promociones y últimos movimientos" />
</p>

<sub>Capturas reales de la app en su versión web de Expo con la API conectada a MySQL (Chromium headless, 820 × 1180 en tablet y 390 × 844 en celular). Los datos son de la semilla de demostración.</sub>

| Estadísticas | Pago de servicios |
|---|---|
| <img src="docs/capturas/app/app-estadisticas.png" alt="Estadísticas con gastos e ingresos de seis meses, barras por mes y dona de gastos por categoría" /> | <img src="docs/capturas/app/app-servicios.png" alt="Pago de servicios con categorías Luz, Agua, Gas, Internet, Telefonía y Cable, y lista de empresas" /> |
| **Cobrar con QR** | **Agregar saldo** |
| <img src="docs/capturas/app/app-cobrar-qr.png" alt="Cobro con QR con el código, el nombre del usuario, monto libre y botón Compartir cobro" /> | <img src="docs/capturas/app/app-agregar-saldo.png" alt="Agregar saldo con pestañas Tarjeta, Código de pago, Voucher y Agente, monto y datos de tarjeta" /> |
| **Promociones** | **Preferencias** |
| <img src="docs/capturas/app/app-promos.png" alt="Promociones con banners de pizzas, cine, café, combos y ropa" /> | <img src="docs/capturas/app/tablet-claro-02-preferencias.png" alt="Preferencias con tema claro, oscuro o del sistema, tamaño del texto, avisos y privacidad" /> |

**Versión celular (390 × 844)**

| Movimientos | Estadísticas | Promociones |
|---|---|---|
| <img src="docs/capturas/app/movil-historial.png" width="260" alt="Movimientos en celular con buscador, filtros por dirección y tipo, totales y lista agrupada por mes" /> | <img src="docs/capturas/app/movil-estadisticas.png" width="260" alt="Estadísticas en celular con periodos de 3, 6 y 12 meses, gastos, ingresos y gráfico por mes" /> | <img src="docs/capturas/app/movil-promos.png" width="260" alt="Promociones en celular con banners de pizzería y cine" /> |

**Tema oscuro y tablet**

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/capturas/app/celular-oscuro-01-inicio.png" width="240" alt="Inicio en tema oscuro, celular"><br><sub>Inicio, tema oscuro</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/celular-claro-06-metas.png" width="240" alt="Metas de ahorro, celular"><br><sub>Metas de ahorro</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/tablet-oscuro-01-inicio.png" width="300" alt="Inicio en tema oscuro, tablet"><br><sub>Tablet, tema oscuro</sub></td>
 </tr>
</table>

Más capturas en [`docs/capturas/app/`](docs/capturas/app/). Flujo principal de la app:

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
| Login | `POST /auth/login` contra la tabla `Usuarios` con freno de 5 intentos fallidos por correo (y 20 por IP) cada 15 min; el cliente guarda `userToken` y `userData` en AsyncStorage; si el token vence, vuelve al ingreso con aviso |
| Recuperar contraseña | `POST /auth/forgot-password`, `/auth/verify-code`, `/auth/reset-password`: código de 6 dígitos (se guarda solo su HMAC), vence en 15 min, 5 intentos, uno por minuto. Sin servicio de correo, fuera de producción el código se muestra en la app y en la consola |
| Biometría | `expo-local-authentication` en `PantallaLogin` y `PantallaSeguridad` |
| Transferencias | `POST /api/transfer` por teléfono, con transacción SQL (descuenta, acredita y registra) |
| Recargas y servicios | `POST /api/topup`, `POST /api/services`; catálogo en `GET /api/services` |
| Agregar saldo | Tarjeta: `POST /api/deposit` con tope de S/ 2 000 por vez y S/ 5 000 al día. Código de pago y voucher: `POST /api/deposit/pending` (el servidor genera el código de 8 dígitos o guarda la foto) y quedan «en espera» hasta confirmarlos con `cd backend && npm run acreditar -- <código>` (o `-- id <n> [rechazar]`) |
| QR | Genera (`react-native-qrcode-svg`), escanea (`expo-camera`) y resuelve con `GET /api/resolve-qr` |
| Metas de ahorro | `GET/POST /api/metas`, `POST /api/metas/add` |
| Contactos, notificaciones, promos | `GET/POST /api/contacts`, `GET /api/notifications`, `GET /api/promos` |
| Perfil y límites | `POST /api/user/update`, `/user/password`, `GET/POST /api/user/limits` |
| Comprobantes | Vista de comprobante; `expo-print`, `expo-sharing` y `react-native-view-shot` en dependencias |
| Estadísticas | `GET /api/stats`: gastos e ingresos por mes y gastos por categoría, con barras y dona animadas (react-native-svg) |
| Historial | `GET /api/transactions`: completo, con filtros por dirección y tipo, orden, agrupado por fecha y compartir resumen |
| Notificaciones | Leer una, leer todas, eliminar con «Deshacer» (deslizando), filtros y globo de no leídas en Inicio |
| Preferencias | `GET/PUT /api/user/preferences`: avisos por tipo y ocultar saldo, guardados en la base (tabla `PreferenciasUsuario`) |
| Límites y bloqueo | Límites diarios reales que el backend hace cumplir y pausa de todos los pagos |
| Reclamos | `GET /api/support`, detalle y cierre: consultas, reclamos y sugerencias con su seguimiento |
| Contactos frecuentes | `GET /api/contacts/frequent`, guardar como contacto y eliminar con «Deshacer» |
| Diseño | React Native + Tailwind (NativeWind 4) con los tokens de CrucePass; responsive en celular y tablet (`useDiseno`). Guía en [`docs/GUIA-DISENO.md`](docs/GUIA-DISENO.md) |
| Tema y texto | Tema Claro / Oscuro / Sistema y tamaño del texto (Normal, Grande, Muy grande) en Preferencias, guardados en el dispositivo; colores por variables de NativeWind (`src/ui/paletas.ts`) |
| Documentación | `docs/` (instalación, configuración, estructura, plan CrucePass, imágenes) |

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
# 1. Base de datos: crear "flashpay"; el backend aplica solo las migraciones pendientes
#    de backend/db/migrations al arrancar (o con: cd backend && npm run migrate).
#    Datos de ejemplo: backend/db/seeders (idempotentes los 007 y 008).

# 2. Backend
cd backend
npm install
npm run dev          # http://localhost:3001 (PORT configurable en backend/.env)

# 3. App (en otra terminal, raíz del repo)
npm install
npx expo start --web --port 8082   # o npx expo start para Expo Go
```

Verificado contra MySQL local y en el navegador (Expo web) a 390 × 844 y 820 × 1180. **No** se probó en un teléfono físico. La URL de la API se configura con `EXPO_PUBLIC_API_URL` (por defecto `http://localhost:3001`; en un teléfono, la IP de tu computadora).

<details>
<summary>Estructura de carpetas</summary>

```text
App.tsx, index.ts          # entrada de la app Expo
src/views/                 # autenticacion, inicio, operaciones, metas, perfil, promociones, soporte, contactos
src/components/ui/         # sistema de diseño (Hoja, Pulsa, Aparece, HojaApp, Toast, Graficos, Acordeon...)
src/navigation/            # AppNavigator (Stack + Bottom Tabs)
src/services/              # api.ts (axios + sesión vencida), preferencias, sesion
src/ui/                    # tokens, paletas (claro/oscuro), tema (TemaProvider), escalaTexto, responsive
src/utils/                 # formato, tarjeta, reglasClave, recargas, qr, haptics
src/__tests__/             # pruebas de la lógica de la app (node --test)
backend/src/               # index.ts, config/db.ts, routes/, controllers/
backend/db/                # migrations/, seeders/, sql/init.sql, 002/003 sueltos
docs/                      # documentación previa (01..06, especificaciones)
```

</details>

<details>
<summary>Variables de entorno (backend/.env)</summary>

`PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (por defecto `localhost`, `root`, vacío, `FlashPay`), `JWT_SECRET` (obligatorio en producción), `CORS_ORIGINS` (orígenes web permitidos en producción, separados por coma) y `TRUST_PROXY` (si va detrás de un proxy). `backend/.env` no se versiona: copia `backend/.env.example` a `backend/.env` y completa los valores.

</details>

## 🧪 Pruebas

```bash
npm test               # app: 17 pruebas con node --test + tsx (src/__tests__), todas en verde
npm run typecheck      # tsc sin errores
npm run lint           # ESLint (eslint-config-expo), 0 problemas
cd backend && npm test # backend: Vitest + Supertest, 104 pruebas en 8 archivos, todas en verde
```

- **Backend:** autenticación y freno de intentos, recuperación con código, transferencias (bloqueo de las dos cuentas en orden), servicios, depósito con topes, recargas pendientes, metas y perfil validados, CORS, límites y pausa de pagos, preferencias, notificaciones, estadísticas, reclamos, historial y migraciones.
- **App:** montos y máximos, fechas, código de cliente, tarjeta (Luhn y vencimiento), reglas de contraseña, código de 6 dígitos, QR de cobro, sesión vencida, paletas (contraste AA en los dos temas y `global.css` igual a `paletas.ts`), tamaño de texto y recargas.

## 🔒 Seguridad

Estado real, **no apto para producción**:

- Login con bcrypt y JWT HS256 (12 h) firmado con `JWT_SECRET`. Todas las rutas `/api` exigen `Authorization: Bearer <token>`, el usuario sale del token y cada consulta filtra por él.
- Montos y saldos siempre en el servidor: transacciones con `FOR UPDATE` (en transferencias se bloquean las dos cuentas en orden de id para que no haya deadlock), máximo S/ 100 000 por operación, límites diarios y pausa de pagos.
- Freno de fuerza bruta en el login y en la recuperación (en memoria: con varias instancias haría falta Redis o la base).
- CORS con lista de orígenes; consultas parametrizadas; errores de MySQL no llegan al cliente.
- Pendiente: revocación de tokens y envío real del código por correo (necesita un servicio SMTP).

## 🚧 Lo que todavía no existe

- Integración bancaria, pasarela de pagos, QR interoperable o cualquier movimiento de dinero real. Las recargas pendientes se confirman a mano con `npm run acreditar`.
- Envío del código de recuperación por correo (sin servicio de correo contratado).
- Revisión con TalkBack en un teléfono físico, CI y despliegue. Idiomas: solo español.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Para errores o ideas, abre un [issue](../../issues/new). Para cambios de código, crea una rama, haz commits pequeños y envía un pull request explicando qué cambia y cómo lo probaste.

## 📄 Licencia

[MIT](LICENSE).

<div align="center"><sub>Hecho por Luiss2080 · FlashPay, prototipo de billetera digital</sub></div>
