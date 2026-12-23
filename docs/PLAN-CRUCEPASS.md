# Plan para llevar FlashPay al nivel de CrucePass

> Referencia: la app Flutter de CrucePass (`C:\laragon\www\CrucePass\frontend`), con su tema (`lib/ui/theme`), sus widgets (`lib/ui/widgets`) y sus pruebas. Las imágenes nuevas están descritas en [IMAGENES-CODEX.md](IMAGENES-CODEX.md).
>
> Cada tarea se hace con un commit por cambio mínimo. Las tareas hechas se marcan con `[x]` y el hash de su commit.

## Resumen del estado

FlashPay es una billetera digital con React Native 0.81 (Expo 54), React Native Paper y React Navigation, y un backend Express + MySQL con JWT (`backend/`). Tiene 27 pantallas y unas 6.600 líneas en `src/`. Las funciones están muy avanzadas: transferir, cobrar con QR, recargar, pagar servicios, depositar, metas de ahorro, historial, comprobantes PDF, seguridad y soporte.

Lo que le falta para estar al nivel de CrucePass es sobre todo **forma**, no funciones:

- **Identidad prestada.** Usa los colores, las palabras («Yapear», «¡Yapeo Exitoso!») y hasta los comentarios de Yape, y nombra bancos reales. Tiene que tener su propia marca.
- **Sin sistema de diseño.** `theme.ts` solo tiene colores. No hay radios, sombras, espacios, tipografía ni componentes comunes. Cada pantalla pinta sus tarjetas, títulos y botones a mano y con medidas distintas.
- **Imágenes de terceros.** La bienvenida, los avatares, las promos y el mapa de agentes cargan imágenes de freepik, ui-avatars, via.placeholder y Google. Sin internet se ven vacías, y no son imágenes propias.
- **Errores de funcionamiento.** Inicio llama a un hook después de un `return` (falla al terminar la carga), el login navega a una pantalla «Register» que no existe y el comprobante vuelve a «Dashboard», que tampoco existe.
- **Sin accesibilidad.** No hay ni un `accessibilityLabel` en toda la app.
- **Sin pruebas en la app.** Solo el backend tiene pruebas (vitest, 2 archivos). CrucePass tiene 26 pruebas de su app.

## Brechas frente a CrucePass

| Área | CrucePass | FlashPay hoy | Prioridad | Esfuerzo |
|---|---|---|---|---|
| Identidad de marca | Paleta propia (`Tono`), nombre y textos propios | Paleta y textos de Yape, bancos reales nombrados | **Alta** | Bajo |
| Funcionamiento básico | Sin errores de rutas ni de hooks | Hook después de `return` en Inicio; rutas `Register` y `Dashboard` inexistentes | **Alta** | Bajo |
| Imágenes | Recursos propios en `assets/` (logo, cabeceras, pie, íconos SVG) | Ícono de plantilla Expo e imágenes remotas de terceros | **Alta** (quitar remotas) / Media (generar nuevas) | Medio |
| Tokens de diseño | `Tono`, degradados, sombra `0 4 16 #0E1B2C12`, radios 24/18/999, `Escalado` | Solo colores | **Alta** | Bajo |
| Componentes comunes | `Hoja`, `IconoVerde`, `EncabezadoApp`, `TituloSeccion`, `AccesoRapido`, `HojaApp`/`OpcionHoja`, `DialogoApp`, `Campo`, `BarraInferior`, `Aviso` | `FadeInView`, `Skeleton`, `SuccessReceipt` | **Alta** (base) / Media (aplicar en todas las pantallas) | Alto |
| Fondo y contraste | Fondo claro `#F1F4F7`, hojas blancas, encabezado con imagen | Fondo morado en toda la app con texto blanco | Media | Medio |
| Encabezado de pantallas | `EncabezadoApp` con imagen, saludo y botones redondos | Cada pantalla arma su cabecera | Media | Medio |
| Barra inferior | `BarraInferior` propia con píldora activa | Barra por defecto de React Navigation, 5 pestañas | Media | Medio |
| Diálogos y hojas | `DialogoApp` y `HojaApp` con el estilo de la app | 46 `Alert.alert` del sistema | Media | Medio |
| Estados vacío, carga y error | Ilustración + mensaje + acción; reintento | Textos grises sueltos; errores solo en consola | **Alta** (componente) / Media (aplicarlo) | Medio |
| Animaciones | `Aparece` y `Pulsa` en tarjetas y botones | `FadeInView` en Inicio | Baja | Bajo |
| Accesibilidad | Etiquetas en botones e íconos, textos legibles | 0 etiquetas | **Alta** (Inicio, login y pestañas) / Media (resto) | Medio |
| Textos | Español consistente, sin mayúsculas gritadas | Mezcla de español e inglés en comentarios, botones en mayúsculas («INGRESAR») | Media | Bajo |
| Registro de cuentas | Login con roles | No hay registro (ni pantalla ni endpoint) | Media | Alto |
| Configuración de la API | — | URL fija `http://localhost:3001` | Media | Bajo |
| Pruebas | 26 pruebas de widgets y lógica | 0 en la app, 2 archivos en el backend | Media | Medio |
| Comprobación de tipos | `flutter analyze` sin errores | Sin script `typecheck` ni lint | Media | Bajo |
| Documentación | README, capturas y guía de diseño | Docs técnicos; sin capturas ni guía de diseño | Baja | Bajo |

## Tareas en orden

### Alta

- [x] **1. Identidad propia.** (`aa36e0b`) Cambiar `src/utils/theme.ts` a la paleta de FlashPay: violeta `#7C3AED`, violeta oscuro `#4C1D95` y ámbar `#F59E0B`. Quitar «Yapear», «¡Yapeo Exitoso!», los comentarios que nombran a Yape y los bancos reales del texto de depósito.
  *Criterio:* `grep -ri yape src` no devuelve nada; el texto blanco sobre los fondos de marca tiene contraste de al menos 4,5:1; los botones de acción siguen siendo legibles.
- [x] **2. Hook fuera de orden en Inicio.** (`9345e47`) Mover `useSafeAreaInsets()` antes del `return` de la carga.
  *Criterio:* ningún hook queda después de un `return`; Inicio pasa de la carga al contenido sin error.
- [x] **3. Rutas que no existen.** (`c98aff0`) El comprobante vuelve a `Home › Inicio`. El enlace «Regístrate aquí» deja de navegar a una pantalla inexistente y avisa que el registro todavía no está disponible.
  *Criterio:* todos los `navigate("…")` apuntan a una pantalla registrada en `AppNavigator.tsx`.
- [x] **4. Sin imágenes remotas de terceros.** (`9ca966e`, `5e7c1e9`, `f1ad2b4`) La bienvenida usa ilustraciones locales hechas con íconos. El avatar usa iniciales en lugar de ui-avatars. Las promos usan una portada propia con degradado. El mapa de agentes usa un marcador local.
  *Criterio:* `grep -rn "https://" src` solo encuentra la URL de la API.
- [x] **5. Tokens y componentes base al estilo CrucePass.** `src/ui/tokens.ts` y, en `src/components/ui/`: `Hoja`, `IconoMarca`, `TituloSeccion`, `AccesoRapido`, `Aviso`, `DialogoApp`, `Campo`, `BotonDegradado`, `FondoDegradado`, `EncabezadoApp` con `BotonRedondo`, `Pantalla` y `BarraInferior` (`27e8581` a `769d17a`).
  *Criterio:* Inicio usa los componentes nuevos; las medidas salen de los tokens.
- [x] **6. Accesibilidad mínima.** Hecho en las pestañas, Inicio, el login y Cambiar contraseña (`b7f574c`, `9ca966e`, `11aea12`). El resto pasa a la tarea 21. Etiquetas y roles en las pestañas, los accesos rápidos de Inicio, la campana, el ojo del saldo y los botones del login.
  *Criterio:* cada botón con solo un ícono tiene un `accessibilityLabel` en español.

### Media

- [x] 7. Fondo claro como en CrucePass (`#F1F4F7`), con encabezado de marca y hojas blancas, en **todas** las pantallas con el layout `Pantalla` (Historial `54ac4af` … Bienvenida `d5affc6`).
- [x] 8. `EncabezadoApp` y `BarraInferior` propios, usados en todas las pantallas (la Bienvenida y Escanear QR tienen cabecera a pantalla completa a propósito).
- [x] 9. `HojaApp`/`OpcionHoja` (`c5621a4`) y `useDialogos` (`65e49fd`) con `avisar`, `confirmar` y `opciones`. Ya no queda ningún `Alert.alert` en la app.
- [x] 10. Estados de carga (`CargandoLista`), vacío ilustrado (`Aviso` con `imagen`), sin resultados y error con «Reintentar» en Historial, Servicios, Favoritos, Metas, Notificaciones y Promos.
- [x] 11. Imágenes de Codex dentro del proyecto en `assets/images/<tipo>/` (29, un commit cada una), con el catálogo `src/ui/imagenes.ts`. `app.json` usa `assets/images/marca/` (`a2b4efd`); se quitaron los íconos viejos de la raíz. Integradas en Login, Inicio, Bienvenida, Metas, Nueva meta, Promociones, estados vacíos, Comprobante y Escanear QR.
- [x] 12. URL de la API configurable con `EXPO_PUBLIC_API_URL` y `.env.example` (`acaba1c`).
- [x] 13. Script `typecheck` (`tsc --noEmit`); sin errores (`6e50353`).
- [x] 14. Pruebas de la app: con `node --test` + `tsx` en lugar de jest-expo (más liviano), 17 pruebas en `src/__tests__/` (montos, fechas, iniciales, saludo, tarjeta, contraseña, código de recuperación, QR, sesión vencida, paletas con contraste AA, tamaño de texto y recargas). `npm test`.
- [x] 15. Registro de cuentas: `POST /auth/register` en el backend, con pruebas, y la pantalla «Crear cuenta» con reglas de contraseña en vivo y aceptación de términos.
- [x] 16. Botones y títulos en tipo oración y textos revisados en español en todas las pantallas.

- [x] 22. **Cambio de contraseña.** `POST /api/user/password` exige JWT y verifica la contraseña actual con bcrypt. Ahora también exige 8 caracteres o más, una letra y un número, un máximo de 72 bytes y que sea distinta de la actual, con 7 pruebas nuevas en vitest (`4fdff48`). En la app, la pantalla `ChangePassword` tiene reglas en vivo, ojo en cada campo y DialogoApp (`1bcd79c`, `b7d156f`), y Seguridad enlaza a ella (`8129c40`).
- [x] 23. **Login al estilo CrucePass:** cabecera, tarjeta, campos en píldora, «Recordarme», botón con degradado, errores claros y carga (`11aea12`). Ya usa `cabeceras/cabecera-login.png` arriba y `cabeceras/pie-login.png` abajo, con «Síguenos en redes» y sus íconos reales.
- [x] 24. **Inicio al estilo CrucePass:** saludo y avatar, tarjeta de saldo, accesos rápidos, promos, favoritos, movimientos, estados vacío y de error (`9ca966e`).
- [ ] 21. Accesibilidad: **hecho** en las pantallas rehechas (roles, etiquetas, estados `selected`/`expanded`, toques de 44–56 px) y ahora también tamaño de texto ajustable y contraste AA comprobado en los dos temas. **Falta** una revisión con TalkBack en un teléfono físico (no se puede hacer desde el navegador).
- [x] 25. Recuperar contraseña: código de 6 dígitos con hash HMAC, vencimiento de 15 min, 5 intentos y un código por minuto (`/auth/forgot-password`, `/auth/verify-code`, `/auth/reset-password`, migración `010`), pantalla en 3 pasos y pruebas en `backend/tests/recuperar.test.ts`. En desarrollo el código se muestra en la app y en la consola; **el envío por correo** necesita contratar un servicio SMTP (decisión del usuario).

### Baja

- [x] 17. Animaciones `Aparece` (escalonada) y `Pulsa`, que respetan «reducir movimiento» del sistema (`ebb6dd8`, `3566d16`, `f2748b9`), en todas las pantallas.
- [x] 18. Escalado de textos: `Text` propio (`src/components/ui/Texto.tsx`) que multiplica el tamaño por el ancho (0,92 a 1,08 respecto de 412 px) y por el tamaño elegido en Preferencias (`src/ui/escalaTexto.ts`, con pruebas).
- [x] 19. Capturas en `docs/capturas/app/` (celular y tablet, claro y oscuro) y guía de diseño en [GUIA-DISENO.md](GUIA-DISENO.md).
- [x] 20. Sin `console.log` ni `console.error` sueltos en `src/` (los errores se muestran con `Aviso`, diálogos o el toast).

### Segunda etapa (funciones e interfaces al nivel CrucePass)

- [x] 26. **React Native + Tailwind (NativeWind 4).** `tailwind.config.js` con los tokens de CrucePass (marca, ámbar, fondo, tinta, gris, línea, radios `tarjeta`/`boton`/`campo`/`pildora`, sombras `suave`/`marca`, anchos `contenido`/`formulario`/`hoja`). Todas las pantallas y componentes usan `className`, una por commit; `style` queda solo para valores animados, imágenes en web, medidas calculadas y componentes de terceros (cámara, degradado SVG).
- [x] 27. **Responsive en celular y tablet.** `useDiseno()` (`src/ui/responsive.ts`): desde 768 px el contenido va centrado con ancho máximo, Inicio, Perfil, Historial, Estadísticas, Favoritos, Metas y Promociones usan 2 columnas, y las hojas, diálogos y la barra inferior tienen ancho máximo y van centrados. Revisado con capturas a 412 × 915 y 820 × 1180.
- [x] 28. **Migraciones automáticas e idempotentes.** `backend/src/db/migraciones.ts` aplica al arrancar (o con `npm run migrate`) solo las pendientes, registradas en `MigracionesAplicadas`, con `GET_LOCK` para que nunca corran en paralelo. Pruebas en `tests/migraciones.test.ts`.
- [x] 29. **Estadísticas.** `GET /api/stats`: gastos e ingresos de 1 a 12 meses y gastos por categoría del mes elegido; pantalla con contadores animados, barras que crecen y dona (react-native-svg), mes seleccionable.
- [x] 30. **Historial completo.** `GET /api/transactions` con chips de dirección y tipo, búsqueda, orden en hoja inferior, agrupado por fecha, resumen compartible y «Reportar un problema».
- [x] 31. **Notificaciones.** Leída/no leída, marcar todas, filtros, agrupadas por fecha, eliminar deslizando con «Deshacer» en un toast, y globo de no leídas en Inicio.
- [x] 32. **Preferencias reales en la base.** Migración `006` (`PreferenciasUsuario`): avisos de movimientos, promociones y seguridad, y ocultar saldo; el backend respeta los avisos al crear notificaciones.
- [x] 33. **Límites y bloqueo.** Límites diarios de envío y de servicios que el backend hace cumplir en transferir, recargar y pagar, y «Pausar pagos» que los bloquea todos.
- [x] 34. **Reclamos con seguimiento.** Migración `007`: categoría (consulta, reclamo, sugerencia), respuesta y fecha de cambio; lista «Mis reclamos», detalle con línea de estados y cierre.
- [x] 35. **Contactos frecuentes.** `GET /api/contacts/frequent`: guardar como contacto, borrar con «Deshacer».
- [x] 36. **Ayuda y Acerca de.** Preguntas frecuentes en acordeón animado, contacto, enlace a reclamos; «Acerca de» con la versión de la app.
- [x] 37. **Opciones y animaciones.** Hojas inferiores con resorte, diálogos propios, toast con «Deshacer», fila deslizable, escala al tocar, entrada escalonada, contadores animados, esqueletos con brillo, gráficos que crecen y tirar para actualizar; todo respeta «reducir movimiento».
- [x] 38. **Sin emojis.** Solo íconos vectoriales (`@expo/vector-icons` y `react-native-svg`) en la app y la documentación.

## Funciones que eran simuladas y ahora son reales

| Función | Antes | Ahora |
|---|---|---|
| Transferir | Mandaba el número con espacios y el backend no lo encontraba | Solo dígitos; n.º de operación real (`93e3ada`, `b33757d`) |
| Depósito con tarjeta | Esperaba 2 s y no subía el saldo | Llama a `/api/deposit`; tarjeta validada sin enviar sus datos (`60b871e`) |
| Comprobantes | N.º de operación al azar | El que devuelve el backend (`ce75899`) |
| Borrar contacto | Solo desaparecía de la pantalla | `DELETE /api/contacts/:id` (`747a6d2`) |
| Soporte | Esperaba 1,5 s y decía «enviado» | `POST /api/support` con migración `004` (`c350df2`, `ca70a92`) |
| Límites | Aviso de éxito falso al «guardar» | Se muestran y se piden a soporte (`a420c4a`) |
| Huella | El interruptor no hacía nada | Se confirma al activarla y el login la usa con sesión guardada (`a420c4a`, `ff66f50`) |
| Tema oscuro | Aviso «(Simulado)» | Tema real Claro / Oscuro / Sistema con NativeWind (tercera etapa) |
| Código de pago | Se inventaba en el teléfono con `Math.random` | Lo genera el servidor, queda en `RecargasPendientes` y se confirma con `npm run acreditar` |
| Voucher | Mostraba «Pendiente» sin enviar nada | La foto viaja al servidor y la recarga queda en espera, con lista y cancelación |
| Agente | Recuadro de mapa sin datos | Tu número real con «Copiar» y los pasos |
| Recuperar contraseña | Pedido a soporte que nadie atendía | Código de 6 dígitos con vencimiento e intentos |
| Límites | Valores fijos en el controlador | Tabla `PreferenciasUsuario`; el backend los hace cumplir |
| Notificaciones | Se marcaban todas como leídas al abrir | Leer, leer todas y eliminar por separado; contador de no leídas |
| Personalización | Pantalla con opciones locales | Preferencias guardadas en la base |

### Tercera etapa (auditoría y pulido, ver [AUDITORIA.md](AUDITORIA.md))

- [x] 39. **Auditoría** con 23 hallazgos y su arreglo, y tabla de cumplimiento de todos los documentos.
- [x] 40. **Seguridad del dinero:** máximo por operación, transferencias sin deadlock, depósito con tarjeta con topes, servicios validados, metas sin pasar del objetivo, perfil validado, errores de MySQL ocultos.
- [x] 41. **Freno de intentos** en el login y la recuperación; **CORS** con lista de orígenes.
- [x] 42. **Recargas pendientes reales** (código de pago y voucher) y agente sin datos falsos.
- [x] 43. **Sesión vencida** vuelve al ingreso con aviso.
- [x] 44. **Tema oscuro** (Claro / Oscuro / Sistema) y **tamaño del texto** en Preferencias; `userInterfaceStyle: automatic`.
- [x] 45. **ESLint** (`npm run lint`, 0 problemas) y **pruebas de la app** (`npm test`).
- [x] 46. Enlaces profundos `flashpay://` y migración `011` para que una base nueva tenga Metas y Promociones.

## Pendiente

Solo queda lo que necesita algo fuera del código:

- 21. Revisión con TalkBack en un teléfono físico.
- Envío del código de recuperación por correo: hay que contratar un servicio SMTP.
- Idiomas: la app está en español; agregar otros es decisión del usuario.
- APK y publicación en tiendas (los hace el usuario).
