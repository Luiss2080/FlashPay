# Auditoría de FlashPay (tercera vuelta)

Revisión hecha leyendo el código de la app (`src/`) y del backend (`backend/src/`), probando los flujos en el navegador (412×915 y 820×1180) y comparando con las capturas de CrucePass (`CrucePass/docs/capturas/app/`).

Gravedad: **alta** = dinero, seguridad o una función que finge; **media** = error visible, dato que debería ser real o falta importante; **baja** = detalle.

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|------|----------|----------|---------|
| 1 | Seguridad / dinero | «Agregar saldo con tarjeta» acredita cualquier monto al instante y sin tope: con el token, cualquiera se suma S/ 1 000 000 con una llamada a `/api/deposit`. El método tampoco se valida. | alta | Tope por operación (S/ 2 000) y por día (S/ 5 000) calculados en el servidor con la fila del usuario bloqueada (`FOR UPDATE`); solo se acepta el método `tarjeta`. |
| 2 | Funciones que fingen | «Código de pago» genera el código en el teléfono con `Math.random` y no lo registra en ningún lado; «Voucher» muestra un comprobante «Pendiente» sin enviar nada al servidor. | alta | Tabla `RecargasPendientes`: el código de 8 dígitos lo genera el servidor (único, vence en 48 h) y el voucher viaja con su foto; ambos quedan «en revisión» y se ven en la pantalla. |
| 3 | Seguridad | Transferencias cruzadas a la vez (A→B y B→A) podían trabarse (deadlock): se bloqueaba solo al emisor y el receptor se tocaba después, y el usuario veía «Deadlock found…». | alta | Se bloquean las dos filas en orden de id (`FOR UPDATE`) antes de mover el dinero. |
| 4 | Seguridad | El login no limita intentos: se puede probar contraseñas sin freno. | alta | Máximo 5 intentos fallidos por correo e IP en 15 minutos; después responde 429 con el tiempo de espera. Lo mismo en recuperar contraseña. |
| 5 | Funciones que fingen | «Recuperar contraseña» solo guarda un pedido para soporte; nadie lo atiende y no hay forma de volver a entrar. | alta | Recuperación real con código de 6 dígitos: se guarda solo su hash (HMAC con el secreto), vence en 15 min, 5 intentos, un código por minuto; en desarrollo el código se muestra en la app y en la consola. |
| 6 | Seguridad / dinero | `parseAmount` no tiene máximo: un monto como 1e12 rompe el `DECIMAL(10,2)` y devuelve un error 500 en vez de un mensaje. | media | Máximo S/ 100 000 por operación en el servidor (y la app lo valida igual). |
| 7 | Validaciones | Pago de servicios: no se comprueba que el servicio exista ni el código de cliente (cualquier texto, cualquier largo); la descripción guardaba «Pago Servicio #3». | media | Se valida que el servicio exista, código de 4 a 30 caracteres alfanuméricos, y la descripción queda con el nombre de la empresa. |
| 8 | Validaciones | Editar perfil no valida nada en el servidor: nombre vacío de espacios, correo sin formato, celular de cualquier largo. | media | Mismas reglas que el registro (nombre 3–100, celular de 9 dígitos que empieza con 9, correo válido). |
| 9 | Validaciones | Metas: el título no tiene largo máximo ni se recorta; el ícono acepta cualquier texto; el objetivo no tiene tope. | media | Título 2–60 caracteres, ícono de la lista conocida, objetivo hasta S/ 100 000; no se puede abonar más de lo que falta. |
| 10 | Validaciones | Transferencia: el celular del destino no se normaliza ni se valida en el servidor. | baja | Se quitan los no dígitos y se exige 9 dígitos que empiezan con 9. |
| 11 | Seguridad | CORS abierto a cualquier origen. | media | Lista de orígenes en `CORS_ORIGINS`; en desarrollo se aceptan `localhost` y la red local. |
| 12 | Sesión | Si el token vence (12 h) la app se queda mostrando errores de conexión en cada pantalla, sin volver al ingreso. | media | Interceptor de 401: borra la sesión y vuelve al ingreso con el aviso «Tu sesión venció». |
| 13 | Funciones que fingen | «Agente»: un recuadro con un ícono de mapa que dice «Agentes FlashPay cerca de ti» sin mapa ni datos. | media | Se cambia por los pasos reales: tu número (el de tu cuenta) con botón Copiar y qué decirle al agente. |
| 14 | Visual | Preferencias: el primer título de sección («Notificaciones») queda montado sobre la cabecera violeta, texto oscuro sobre violeta. | media | La pantalla empieza con una hoja (Apariencia) como el resto; el título queda sobre el fondo claro. |
| 15 | Visual | En web el interruptor activo pinta el círculo verde azulado (color por defecto de react-native-web), no el de la marca. | baja | `activeThumbColor` y colores de la marca en `FilaInterruptor`. |
| 16 | Apariencia | No hay tema oscuro. | media | Tema oscuro con NativeWind: colores por variables (`vars`), `darkMode: "class"`, opción Claro / Oscuro / Sistema en Preferencias, guardada. |
| 17 | Accesibilidad | No se puede agrandar el texto dentro de la app. | media | Tamaño de texto (Normal, Grande, Muy grande) en Preferencias, aplicado a toda la app. |
| 18 | Pruebas | La app no tiene ninguna prueba propia (formatos, validaciones, montos, tarjeta, QR). | media | Pruebas de la lógica de la app con `node --test` (vía `tsx`). |
| 19 | Calidad | No hay ESLint configurado. | media | `eslint-config-expo` con `npx expo lint`, 0 problemas. |
| 20 | Pruebas | Faltan pruebas del backend para depósitos, servicios, metas, recuperación de clave y límites de intento. | media | Pruebas nuevas en `backend/tests/`. |
| 21 | Comparación CrucePass | CrucePass muestra en Inicio la actividad del mes con números grandes y un gráfico; FlashPay ya tiene el resumen de gasto y Estadísticas. Sin brecha importante. | baja | Sin cambio. |
| 22 | Rendimiento | Historial pinta hasta 200 movimientos con `.map` dentro del `ScrollView`. Con 200 filas simples no se nota; con miles sí. | baja | Se pintan de a 40 con «Mostrar más»; los totales y el resumen siguen usando toda la lista. |
| 23 | Docs | El README no menciona tema oscuro, tamaño de texto, recuperación con código, recargas pendientes, ESLint ni las pruebas de la app. | baja | README, docs 01–06, especificaciones, credenciales y guía de diseño al día. |
| 24 | Apariencia | Los estados de los reclamos (Recibido, En revisión, Resuelto) tenían colores fijos que en oscuro se leían mal. | baja | Colores del tema (`paleta[color]`). |
| 25 | Base de datos | `Metas` y `Promociones` solo existían en scripts sueltos (`db/002`, `db/003`): una base nueva creada solo con las migraciones quedaba sin esas tablas. | media | Migración `011_metas_promociones.sql` (idempotente). |
| 26 | Apariencia | `app.json` tenía `userInterfaceStyle: light`, así que «Sistema» no recibía el tema oscuro del teléfono. | media | `automatic`, y esquema `flashpay://` con enlaces a cobrar, enviar, recargar, metas, notificaciones y recuperar. |
| 27 | Consola (web) | En Estadísticas y Metas react-native-web avisa «non-boolean attribute collapsable»; viene de una librería (no de `src/`). | baja | Se deja: no afecta y no se puede tocar sin parchear la dependencia. |

**Estado:** los 27 hallazgos están arreglados salvo el 21 (sin brecha) y el 27 (librería de terceros).

## Lo que está bien (sin cambios)

- Todas las rutas de `/api` exigen JWT y toman el usuario del token; cada consulta filtra por `id_usuario` (contactos, metas, notificaciones, reclamos): no se pueden ver ni tocar datos de otro usuario.
- Saldos y montos se calculan en el servidor; transferencias, recargas, servicios y metas usan transacción con `FOR UPDATE` o `UPDATE … WHERE saldo >= ?`.
- Consultas con parámetros (`?`) en todas partes; las únicas columnas armadas en SQL salen de listas fijas.
- Contraseñas con bcrypt, mismo mensaje para usuario inexistente y clave incorrecta, reglas de contraseña iguales en app y servidor.
- Límites diarios y pausa de pagos se hacen cumplir en el servidor.
- Estados vacíos, de error y de carga en las listas (historial, contactos, notificaciones, metas, reclamos, promociones).
- Íconos vectoriales, sin emojis y textos en tú; los botones comunes (`Pulsa`, `BotonRedondo`, `OpcionHoja`) ya llevan rol y etiqueta.

## Cumplimiento de documentos

Cada ítem de los documentos del proyecto, su estado y dónde está. **Hecho** = ya estaba; **hecho ahora** = en esta vuelta; **abierto** = necesita algo fuera del código (teléfono físico, servicio pagado o decisión del usuario).

### PLAN-CRUCEPASS.md

| Ítem | Estado | Dónde |
|---|---|---|
| 1. Identidad propia (paleta violeta y ámbar, sin Yape ni bancos) | hecho | `tailwind.config.js`, `src/ui/paletas.ts`, migración `008_nombres_ficticios.sql` |
| 2. Hook en orden en Inicio | hecho | `src/views/inicio/PantallaInicio.tsx` |
| 3. Rutas que existen | hecho | `src/navigation/AppNavigator.tsx` |
| 4. Sin imágenes remotas | hecho | `src/ui/imagenes.ts` (solo `require` locales) |
| 5. Tokens y componentes base | hecho | `src/ui/tokens.ts`, `src/components/ui/` |
| 6. Accesibilidad mínima | hecho | roles y etiquetas en `Pulsa`, `BotonRedondo`, `OpcionHoja`, pestañas |
| 7. Fondo claro y hojas | hecho (y en oscuro ahora) | `Pantalla.tsx`, `bg-fondo`/`bg-superficie` |
| 8. `EncabezadoApp` y `BarraInferior` | hecho | `src/components/ui/EncabezadoApp.tsx`, `BarraInferior.tsx` |
| 9. Diálogos y hojas propios, sin `Alert.alert` | hecho | `DialogoApp.tsx`, `HojaApp.tsx`; solo queda nombrado en un comentario |
| 10. Estados de carga, vacío y error | hecho | `Aviso.tsx`, `CargandoLista`, `Skeleton` |
| 11. Imágenes Codex en `assets/images/<tipo>/` | hecho | 40 PNG, ninguno > 500 KB |
| 12. URL de la API configurable | hecho | `EXPO_PUBLIC_API_URL` en `src/services/api.ts` |
| 13. `typecheck` | hecho | `npm run typecheck`, 0 errores |
| 14. Pruebas de la app | hecho ahora | `src/__tests__/` (17), `npm test` |
| 15. Registro de cuentas | hecho | `POST /auth/register`, `PantallaRegistro.tsx`, `backend/tests/api.test.ts` |
| 16. Tipo oración y textos en tú | hecho | todas las pantallas |
| 17. `Aparece` y `Pulsa` con «reducir movimiento» | hecho | `src/components/ui/Aparece.tsx`, `Pulsa.tsx` |
| 18. Escalado de textos | hecho ahora | `src/components/ui/Texto.tsx`, `src/ui/escalaTexto.ts`, `src/__tests__/tema.test.ts` |
| 19. Capturas y guía de diseño | hecho ahora | `docs/capturas/app/` (19), `docs/GUIA-DISENO.md` |
| 20. Sin `console.log` en `src/` | hecho | ESLint 0 problemas |
| 21. Revisión con TalkBack | **abierto** | necesita un teléfono Android físico; en web se revisaron roles, etiquetas y contraste AA |
| 22. Cambio de contraseña con la actual | hecho | `POST /api/user/password`, `backend/tests/api.test.ts` |
| 23. Login al estilo CrucePass (con acceso rápido y «Síguenos en redes») | hecho | `PantallaLogin.tsx`, `CuentasDemo.tsx` |
| 24. Inicio al estilo CrucePass | hecho | `PantallaInicio.tsx` |
| 25. Recuperar contraseña real | hecho ahora | `recuperarController.ts`, migración `010`, `PantallaRecuperarClave.tsx`, `backend/tests/recuperar.test.ts`. **Abierto:** enviarlo por correo (necesita un servicio SMTP) |
| 26. React Native + NativeWind | hecho | `tailwind.config.js`, `global.css`, `babel.config.js` |
| 27. Responsive celular y tablet | hecho | `src/ui/responsive.ts`; capturas `tablet-*.png` |
| 28. Migraciones automáticas | hecho (011 ahora) | `backend/src/db/migraciones.ts`, `backend/tests/migraciones.test.ts` |
| 29. Estadísticas | hecho | `GET /api/stats`, `PantallaEstadisticas.tsx`, `backend/tests/funciones.test.ts` |
| 30. Historial completo | hecho (paginado ahora) | `GET /api/transactions`, `PantallaHistorial.tsx` |
| 31. Notificaciones | hecho | `PantallaNotificaciones.tsx`, `backend/tests/funciones.test.ts` |
| 32. Preferencias en la base (y tema y texto ahora) | hecho | migración `006`, `PantallaPreferencias.tsx`, `backend/tests/preferencias.test.ts` |
| 33. Límites y pausa de pagos | hecho | `utils/preferencias.ts` del backend, `backend/tests/preferencias.test.ts` |
| 34. Reclamos con seguimiento | hecho | migración `007`, `src/views/soporte/`, `backend/tests/funciones.test.ts` |
| 35. Contactos frecuentes | hecho | `GET /api/contacts/frequent` |
| 36. Ayuda y Acerca de | hecho | `src/views/perfil/PantallaAyuda.tsx`, `PantallaAcercaDe.tsx` |
| 37. Opciones y animaciones | hecho | `HojaApp`, `Toast`, `FilaDeslizable`, `Graficos` |
| 38. Sin emojis | hecho | íconos `@expo/vector-icons` y `react-native-svg` |
| Tabla «funciones simuladas» (transferir, depósito, comprobantes, contactos, soporte, límites, huella, tema oscuro, código de pago, voucher, agente, recuperar) | hecho (las 5 últimas ahora) | ver la tabla del plan; `recargasController.ts`, `backend/tests/recargas.test.ts` |
| 39–46. Tercera etapa | hecho ahora | esta auditoría |
| Pendiente: lint | hecho ahora | `eslint.config.js`, `npm run lint` |
| Pendiente: tema oscuro | hecho ahora | `src/ui/tema.tsx`, `global.css`, capturas `*-oscuro-*` |
| Pendiente: idiomas | **abierto** | decisión del usuario (hoy todo en español) |
| APK y tiendas | **abierto** | los hace el usuario (sin Gradle ni prebuild aquí) |

### ESPECIFICACIONES_TECNICAS.md

| Ítem | Estado | Dónde |
|---|---|---|
| Login, registro, biometría | hecho | `authController.ts`, `PantallaLogin.tsx`, `expo-local-authentication` |
| Freno de intentos | hecho ahora | `backend/src/utils/intentos.ts`, `backend/tests/recuperar.test.ts` |
| Sesión vencida | hecho ahora | `src/services/api.ts`, `src/services/sesion.ts`, `src/__tests__/validaciones.test.ts` |
| Transferencias con `FOR UPDATE` en orden | hecho ahora | `operationsController.ts`, `backend/tests/operaciones.test.ts` |
| Recargas y servicios validados | hecho ahora | `operationsController.ts`, `backend/tests/operaciones.test.ts` |
| Agregar saldo (tarjeta con topes, código, voucher, agente) | hecho ahora | `operationsController.ts`, `recargasController.ts`, `scripts/acreditarRecarga.ts`, `PantallaDeposito.tsx` |
| QR escanear y cobrar | hecho | `PantallaEscanearQR.tsx`, `PantallaCobrar.tsx`, `GET /api/resolve-qr`, `src/__tests__/validaciones.test.ts` (QR) |
| Metas | hecho (validadas ahora) | `metasController.ts`, `backend/tests/operaciones.test.ts` |
| Tema y tamaño del texto | hecho ahora | `src/ui/tema.tsx`, `src/ui/escalaTexto.ts`, `src/__tests__/tema.test.ts` |
| Hápticos y animaciones | hecho | `src/utils/haptics.ts`, `Aparece`, `Pulsa` |
| Esquema de base | hecho | migraciones 001–011 |

### IMAGENES-CODEX.md (lista §9)

| Ítem | Estado | Dónde |
|---|---|---|
| Las 40 imágenes existen con su nombre | hecho | `assets/images/<tipo>/`, `src/ui/imagenes.ts` |
| Sin el morado ni el turquesa viejos | hecho | revisado en las capturas |
| Sin marcas reales, tarjetas, QR reales ni rostros | hecho | revisado; datos con nombres ficticios (migración `008`) |
| Textos exactos | hecho | revisado |
| Series coherentes | hecho | revisado (metas, bienvenida) |
| PNG transparentes sin fondo falso | hecho | esquinas con alfa 0 en ilustraciones, metas, servicios y vacíos |
| Cabeceras con zona libre | hecho | `cabeceras/*.png` |
| Paleta nueva en el código | hecho | `tailwind.config.js`, `src/ui/paletas.ts` |
| Ninguna > 500 KB | hecho | `find assets -size +500k` vacío |
| `app.json` con `assets/images/marca/` | hecho | `app.json` |

### Docs 01–06, credenciales y README

| Ítem | Estado | Dónde |
|---|---|---|
| 01 Introducción (stack y funciones reales, sin «Prepared») | hecho ahora | `docs/01_INTRODUCCION.md` |
| 02 Instalación (base `flashpay`, migraciones solas, puerto 8082, pruebas, `acreditar`) | hecho ahora | `docs/02_INSTALACION.md` |
| 03 Configuración (puertos, `JWT_SECRET`, `CORS_ORIGINS`, `TRUST_PROXY`, `EXPO_PUBLIC_API_URL`) | hecho ahora | `docs/03_CONFIGURACION.md`, `backend/.env.example` |
| 04 Dependencias (sin `expo-barcode-scanner` ni Lottie, que no se usan) | hecho ahora | `docs/04_DEPENDENCIAS.md` |
| 05 y Credenciales (`admin@` y `juan@`, freno, recuperación) | hecho ahora | `docs/05_CREDENCIALES.md`, `docs/CREDENCIALES_Y_ACCESO.md` |
| 06 Estructura | hecho ahora | `docs/06_ESTRUCTURA.md` |
| README: capturas, funciones, pruebas, seguridad y límites reales | hecho ahora | `README.md` |

### Lo que queda abierto (y por qué)

- **TalkBack** (tarea 21): necesita un teléfono Android físico.
- **Correo del código de recuperación:** necesita contratar un servicio SMTP; mientras, el código se ve en desarrollo y nunca en producción.
- **Idiomas:** decisión del usuario.
- **APK y publicación en tiendas:** los hace el usuario.
- **Freno de intentos en memoria:** sirve con un solo proceso; con varias instancias habría que pasarlo a Redis o a la base (decisión de despliegue).
