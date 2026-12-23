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
| 22 | Rendimiento | Historial pinta hasta 200 movimientos con `.map` dentro del `ScrollView`. Con 200 filas simples no se nota; con miles sí. | baja | Se deja; el servidor ya corta en 200 (máx. 500). Anotado como pendiente. |
| 23 | Docs | El README no menciona tema oscuro, tamaño de texto, recuperación con código, recargas pendientes, ESLint ni las pruebas de la app. | baja | README y docs al día. |

## Lo que está bien (sin cambios)

- Todas las rutas de `/api` exigen JWT y toman el usuario del token; cada consulta filtra por `id_usuario` (contactos, metas, notificaciones, reclamos): no se pueden ver ni tocar datos de otro usuario.
- Saldos y montos se calculan en el servidor; transferencias, recargas, servicios y metas usan transacción con `FOR UPDATE` o `UPDATE … WHERE saldo >= ?`.
- Consultas con parámetros (`?`) en todas partes; las únicas columnas armadas en SQL salen de listas fijas.
- Contraseñas con bcrypt, mismo mensaje para usuario inexistente y clave incorrecta, reglas de contraseña iguales en app y servidor.
- Límites diarios y pausa de pagos se hacen cumplir en el servidor.
- Estados vacíos, de error y de carga en las listas (historial, contactos, notificaciones, metas, reclamos, promociones).
- Íconos vectoriales, sin emojis y textos en tú; los botones comunes (`Pulsa`, `BotonRedondo`, `OpcionHoja`) ya llevan rol y etiqueta.
