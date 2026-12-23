# Imágenes para generar con Codex — FlashPay

Este documento lista todas las imágenes que hay que generar con Codex para que FlashPay tenga la misma terminación visual que **CrucePass**. Cada imagen tiene su archivo de destino, su tamaño, la pantalla donde se usa y el prompt completo para copiar y pegar.

> **Cómo usarlo:** genera primero el ícono, porque las cabeceras lo incluyen. Guarda cada imagen en `assets/` con el nombre exacto: las de marca en la raíz de `assets/`, como hoy, y el resto en `assets/images/`. Al final, marca el checklist. El código que las usa se cambia en otra tarea, con un commit por cambio.

---

## 1. Identidad visual

**Concepto:** billetera digital rápida, segura y cercana: enviar, cobrar con QR, pagar servicios, recargar y ahorrar con metas. El rayo de FlashPay representa la velocidad y el ámbar, la energía del dinero que se mueve.

> **Atención:** **Cambio de paleta obligatorio.** Hoy `src/utils/theme.ts` usa morado `#742384` y turquesa `#00CBB2`, que son la identidad de Yape (otra marca real). FlashPay debe tener su propia identidad, y por eso se adopta la del `docs/assets/logo.svg`: **violeta + ámbar**. Hay que actualizar `src/utils/theme.ts` con los tokens de abajo en una tarea aparte. Ninguna imagen de este documento debe usar `#742384` ni `#00CBB2`.

| Token | Hex | Uso |
|---|---|---|
| `violeta` (primario) | `#7C3AED` | Botones, pestaña activa, montos |
| `violetaOscuro` | `#4C1D95` | Cabeceras, pie del login, degradados |
| `violetaClaro` | `#EDE9FE` | Fondos de chips y de íconos |
| `ambar` (acento) | `#F59E0B` | Rayo del logo, arco, subrayados, destellos |
| `ambarClaro` | `#FCD34D` | Brillos y halos |
| `tinta` | `#1E1B2E` | Textos |
| `fondo` | `#F1F4F7` | Fondo de pantallas (igual que CrucePass) |
| `exito` | `#16A34A` | Ingresos y operación exitosa |
| `error` | `#DC2626` | Egresos y error |

**Degradado de marca:** `#4C1D95 → #7C3AED → #F59E0B` en diagonal, de abajo a la izquierda hacia arriba a la derecha. Es el mismo del logo.

**Fórmula de CrucePass que se replica:**
- **Logo:** objeto 3D semirrealista de frente, dentro de un cuadrado redondeado con degradado y un arco de acento.
- **Cabecera del login:** escena fotorrealista a la derecha. A la izquierda, el logo, el nombre, el eslogan y un subrayado curvo. Abajo, una base blanca con una curva diagonal de color.
- **Pie del login:** ola con degradado oscuro, skyline tenue y eslogan.
- **Cabecera del inicio:** escena a la derecha y el lado izquierdo despejado para el saludo, el avatar y el saldo. Abajo, una curva que se funde con `#F1F4F7`.
- **Estados vacíos:** ilustraciones planas con trazo del color primario y una sombra elíptica `#DCE3E9`.

**Reglas que se pegan al final de todos los prompts:**

```
Restricciones: sin marcas reales, sin logos de terceros (nada de Yape, Plin, BCP, Visa, Mastercard, Tigo Money, bancos ni similares), sin los colores morado #742384 ni turquesa #00CBB2, sin números de tarjeta reales (usar solo "•••• 4821"), sin códigos QR escaneables reales (QR decorativo con un patrón inventado), sin rostros identificables (personas de espalda, de lejos o estilizadas), sin marcas de agua, sin texto salvo el indicado exactamente entre comillas con esa ortografía y acentos. Alta nitidez, colores fieles a los hex indicados.
```

---

## 2. Inventario actual → acción

| Archivo o recurso actual | Dónde se usa | Acción | Archivo nuevo |
|---|---|---|---|
| `assets/icon.png` (1024², plantilla Expo) | `app.json` → `icon`; `src/views/operaciones/PantallaComprobante.tsx:110` | **Reemplazar** | `assets/icon.png` |
| `assets/adaptive-icon.png` (plantilla Expo) | `app.json` → `android.adaptiveIcon.foregroundImage` | **Reemplazar** | `assets/adaptive-icon.png` |
| `assets/splash-icon.png` (plantilla Expo) | `app.json` → `splash.image` | **Reemplazar** | `assets/splash.png` (borrar `splash-icon.png`) |
| `assets/favicon.png` (48², plantilla Expo) | `app.json` → `web.favicon` | **Reemplazar** (derivado) | `assets/favicon.png` |
| Ícono Ionicons `wallet` (120 px) en el login | `src/views/autenticacion/PantallaLogin.tsx:108` | **Nueva** | `images/cabecera-login.png` + `images/pie-login.png` |
| Diapositiva de bienvenida 1 (freepik «wallet concept») | `src/views/autenticacion/PantallaBienvenida.tsx:24` | **Reemplazar** | `images/bienvenida-enviar.png` |
| Diapositiva de bienvenida 2 (freepik «digital marketing») | `src/views/autenticacion/PantallaBienvenida.tsx:33` | **Reemplazar** | `images/bienvenida-servicios.png` |
| Diapositiva de bienvenida 3 (freepik «security concept») | `src/views/autenticacion/PantallaBienvenida.tsx:42` | **Reemplazar** | `images/bienvenida-seguridad.png` |
| Promo «Descuento en Cine» (Unsplash) | `backend/db/002_promos_migration.sql:15` → `src/views/promociones/PantallaPromociones.tsx:36` | **Reemplazar** | `images/promo-cine.png` |
| Promo «Comida Rápida» (Unsplash) | `backend/db/002_promos_migration.sql:16` | **Reemplazar** | `images/promo-comida.png` |
| Promo «Tienda de Ropa» (Unsplash) | `backend/db/002_promos_migration.sql:17` | **Reemplazar** | `images/promo-ropa.png` |
| Promo «Tecnología» (Unsplash) | `backend/db/002_promos_migration.sql:18` | **Reemplazar** | `images/promo-tecnologia.png` |
| Íconos Ionicons de metas (`airplane`, `laptop`, `piggy-bank`) | `backend/db/003_metas_migration.sql:16-17` → `src/views/metas/PantallaMetas.tsx:57` | **Nueva** (imagen por tipo de meta) | `images/meta-*.png` |
| Inicio sin cabecera ni tarjeta ilustrada | `src/views/inicio/PantallaInicio.tsx` | **Nueva** | `images/cabecera-inicio.png`, `images/tarjeta-flashpay.png` |
| Comprobante sin ilustración de éxito | `src/views/operaciones/PantallaComprobante.tsx`, `src/components/SuccessReceipt.tsx` | **Nueva** | `images/operacion-exitosa.png` |
| Cobro con QR sin marco | `src/views/operaciones/PantallaCobrar.tsx`, `PantallaEscanearQR.tsx` | **Nueva** | `images/marco-qr.png` |
| Listas vacías | Historial, notificaciones, favoritos, metas, promociones | **Nueva** | `images/vacio-*.png` |

**Resumen:** 11 para reemplazar (4 de la app y 7 remotas), 1 para eliminar (`splash-icon.png`) y 18 nuevas.

> **Nota de código (otra tarea):** además de `theme.ts`, hay que cambiar en `app.json` `splash.backgroundColor` y `android.adaptiveIcon.backgroundColor` de `#ffffff` a `#4C1D95`, y servir las imágenes de las promociones desde el backend (`backend/public/img/`) con rutas relativas en lugar de URL de Unsplash.

---

## 3. Imágenes de marca

### 3.1 Ícono de la app — `assets/icon.png`

- **Generar:** 1024×1024 · **Final:** 1024×1024, PNG **sin** transparencia.
- **Uso:** `app.json` (`icon`), el logo de las cabeceras y el sello del comprobante (`PantallaComprobante.tsx:110`).

```
Ícono de aplicación móvil para "FlashPay", una billetera digital. Estilo 3D semirrealista y brillante, como un ícono premium de iOS: cuadrado con esquinas muy redondeadas (radio 22%) que ocupa todo el lienzo. Fondo con degradado diagonal de #4C1D95 (abajo a la izquierda) a #7C3AED (arriba a la derecha), con un brillo radial suave arriba. En el centro, una billetera de cuero moderna color violeta claro #EDE9FE, vista de frente y entreabierta, de la que asoman una tarjeta y un billete estilizados, sin números ni marcas. Sobre la billetera, un rayo grande en relieve de color ámbar #F59E0B con brillo dorado #FCD34D, inclinado como en movimiento. Un arco luminoso ámbar, grueso y con brillo, rodea la billetera desde abajo a la izquierda hasta arriba a la derecha. Sombra suave debajo. Composición centrada con un margen interior del 10%, que se lea bien a 48 px. Sin texto, sin letras, sin marcas.
```

### 3.2 Ícono adaptativo de Android — `assets/adaptive-icon.png`

- **Generar:** 1024×1024 · **Final:** 1024×1024, PNG **con fondo transparente**.
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage`, con `backgroundColor: "#4C1D95"`.

```
La misma billetera violeta claro #EDE9FE entreabierta con el rayo ámbar #F59E0B en relieve y el arco luminoso ámbar del ícono de FlashPay, pero SIN el cuadrado de fondo: fondo completamente transparente (PNG con canal alfa). El conjunto ocupa solo el 60% central del lienzo (zona segura del ícono adaptativo de Android). Estilo 3D semirrealista brillante, sombra suave debajo. Sin texto.
```

### 3.3 Pantalla de carga — `assets/splash.png`

- **Generar:** 1024×1536 · **Final:** 1284×2778, extendiendo el degradado. PNG.
- **Uso:** `app.json` → `splash.image` con `resizeMode: "cover"` y `backgroundColor: "#4C1D95"`.

```
Pantalla de carga vertical para la billetera digital "FlashPay". Fondo con degradado vertical de #4C1D95 (abajo) a #7C3AED (arriba), con un brillo radial ámbar muy suave detrás del centro. En el centro exacto va el ícono de FlashPay: una billetera violeta claro con un rayo ámbar en relieve y un arco ámbar, dentro de un cuadrado redondeado con degradado violeta y sombra difusa. Debajo del ícono, el texto "FlashPay" en tipografía sans serif gruesa y redondeada, en blanco, y debajo un subrayado curvo ámbar #F59E0B. En el tercio inferior, partículas doradas y líneas de luz ámbar muy tenues que suben en diagonal, como chispas de energía. Minimalista, elegante y con mucho aire. El único texto permitido es "FlashPay".
```

### 3.4 Favicon — `assets/favicon.png`

- **No se genera.** Se reduce `icon.png` a 48×48 y a 192×192.

### 3.5 Cabecera del login — `assets/images/cabecera-login.png`

- **Generar:** 1536×1024 · **Final:** 1536×977 (proporción 841:535 de CrucePass). PNG.
- **Uso:** parte superior de `src/views/autenticacion/PantallaLogin.tsx`, en lugar del ícono `wallet`. El formulario va debajo, en una tarjeta blanca.

```
Banner superior horizontal para la pantalla de inicio de sesión de la billetera digital "FlashPay", con la composición de una cabecera premium de app financiera.

Lado derecho (60% del ancho): escena fotorrealista en una cafetería moderna con luz cálida de tarde. Una mano sostiene un teléfono inteligente, sin marca visible, con la pantalla mostrando un círculo violeta #7C3AED con un check blanco grande. El teléfono se acerca a un cartel pequeño de mostrador con un código QR decorativo inventado sobre fondo violeta. Partículas y destellos ámbar #F59E0B salen del teléfono, como un pago instantáneo. Fondo desenfocado con bokeh cálido y tonos violeta. No se ve el rostro de nadie, solo la mano y el antebrazo.

Lado izquierdo (40% del ancho): fondo blanco que se funde con la escena. Arriba a la izquierda, el ícono de la app (cuadrado redondeado violeta con una billetera y un rayo ámbar). Debajo, el nombre "FlashPay" muy grande en tipografía sans serif gruesa: "Flash" en violeta oscuro #4C1D95 y "Pay" en ámbar #F59E0B. Debajo, el eslogan "Tu billetera digital, al instante" en gris #5E6B78, tamaño mediano, y bajo él un subrayado curvo fino con degradado de #7C3AED a #F59E0B.

Borde inferior: una base blanca con una curva diagonal amplia que sube de izquierda a derecha, con una cinta fina de degradado #7C3AED → #F59E0B siguiendo la curva, para que la tarjeta blanca del formulario continúe sin corte.

Los únicos textos permitidos son "FlashPay" y "Tu billetera digital, al instante", con esa ortografía exacta.
```

### 3.6 Pie del login — `assets/images/pie-login.png`

- **Generar:** 1536×1024 · **Final:** 1536×466 (proporción 841:255). PNG.
- **Uso:** parte inferior de `PantallaLogin.tsx` y de `PantallaRecuperarClave.tsx`.

```
Franja horizontal decorativa para el pie de la pantalla de login de la billetera "FlashPay". La mitad superior es blanca. Desde la izquierda sube una ola amplia y suave, rellena con un degradado oscuro de #1E1B2E a #4C1D95, con una segunda ola más fina encima en #7C3AED y un borde brillante ámbar #F59E0B. Dentro de la ola, a la derecha, la silueta muy tenue de un skyline de ciudad en violeta translúcido (opacidad 25%) con pequeñas chispas doradas. Centrado sobre la parte oscura, el texto "Paga fácil, paga con FlashPay" en blanco y tipografía sans serif itálica, con "FlashPay" en ámbar #F59E0B y un subrayado curvo ámbar. Estilo vectorial limpio con degradados suaves. El único texto permitido es "Paga fácil, paga con FlashPay", con esa ortografía exacta.
```

### 3.7 Cabecera del inicio — `assets/images/cabecera-inicio.png`

- **Generar:** 1536×1024 · **Final:** 1536×685 (proporción 841:375). PNG.
- **Uso:** fondo superior de `src/views/inicio/PantallaInicio.tsx`, detrás del saludo, el avatar, el saldo y los botones de notificaciones y ocultar saldo.

```
Banner horizontal abstracto para la cabecera de la pantalla principal de una billetera digital. Fondo con degradado diagonal de #4C1D95 (izquierda) a #7C3AED (derecha). En la DERECHA, una composición 3D semirrealista flotante: un teléfono inteligente sin marca inclinado, con la pantalla en violeta claro, rodeado de monedas doradas ámbar #F59E0B, una tarjeta violeta sin números, un rayo ámbar brillante y un pequeño cohete de papel violeta claro, todos con sombras suaves y destellos dorados. Formas orgánicas violeta claro translúcidas en el fondo. Los dos tercios izquierdos más lisos y oscuros (#4C1D95 con un leve brillo), sin objetos, para poner encima texto blanco con el saludo y el saldo. Borde inferior: una curva amplia y suave que se funde con el gris muy claro #F1F4F7, con una cinta fina de degradado #7C3AED → #F59E0B sobre la curva. Sin texto, sin logos, sin personas.
```

### 3.8 Tarjeta FlashPay — `assets/images/tarjeta-flashpay.png`

- **Generar:** 1536×1024 · **Final:** 1012×638 (proporción de una tarjeta, 85,6 × 54 mm). PNG **transparente** fuera de la tarjeta.
- **Uso:** tarjeta del saldo en `PantallaInicio.tsx` y en `src/views/perfil/PantallaPerfil.tsx` (los textos del saldo se escriben encima desde el código).

```
Tarjeta de billetera digital vista de frente y perfectamente plana, con esquinas redondeadas de 32 px, fondo transparente fuera de la tarjeta (PNG con alfa). Superficie con degradado diagonal de #4C1D95 a #7C3AED y una onda curva ámbar #F59E0B translúcida que cruza desde la esquina inferior derecha. Textura sutil de brillo satinado. Arriba a la izquierda, un chip dorado estilizado. Arriba a la derecha, un rayo ámbar pequeño. Abajo a la izquierda, el texto "•••• 4821" en blanco, tipografía monoespaciada. Abajo a la derecha, el texto "FlashPay" en blanco con "Pay" en ámbar. Zona central libre, sin decoración, para escribir el saldo encima desde la app. Sin logos de Visa, Mastercard ni bancos. Los únicos textos permitidos son "•••• 4821" y "FlashPay".
```

---

## 4. Bienvenida (sustituye las imágenes de freepik)

- **Generar:** 1024×1024 · **Final:** 800×800, PNG **transparente**.
- **Uso:** las tres diapositivas de `src/views/autenticacion/PantallaBienvenida.tsx:24, 33 y 42`. Se cambia `{ uri: … }` por `require(...)`.

Estilo común:

```
Estilo común: ilustración 3D semirrealista con volumen suave y aspecto de juguete, paleta violeta #7C3AED, violeta oscuro #4C1D95, violeta claro #EDE9FE, ámbar #F59E0B y dorado #FCD34D, iluminación de estudio suave, sombra elíptica difusa gris #DCE3E9 debajo, composición centrada que ocupa el 75% del lienzo, fondo completamente transparente (PNG con alfa), sin texto, personas solo estilizadas sin rasgos faciales.
```

| Archivo | Diapositiva (título actual) | Escena |
|---|---|---|
| `bienvenida-enviar.png` | «Envía dinero al instante» | `Dos teléfonos inteligentes sin marca, uno frente al otro, con un arco de luz ámbar que va de uno al otro llevando una moneda dorada y un rayo; chispas doradas alrededor.` |
| `bienvenida-servicios.png` | «Paga tus servicios» | `Un teléfono inteligente rodeado de cuatro íconos flotantes en burbujas violeta claro: una bombilla (luz), una gota (agua), una señal wifi (internet) y una llama (gas), cada uno con un check ámbar pequeño.` |
| `bienvenida-seguridad.png` | «Seguridad Total» | `Un escudo violeta grande con un candado dorado en el centro y una huella digital estilizada en ámbar, delante de un teléfono inteligente; destellos de protección alrededor.` |

---

## 5. Promociones (sustituyen las de Unsplash)

- **Generar:** 1536×1024 · **Final:** 1000×500 (2:1, para `Card.Cover`), WebP o PNG.
- **Uso:** `src/views/promociones/PantallaPromociones.tsx:36`, a través de `imagen_url` en `backend/db/002_promos_migration.sql:15-18`.

Estilo común:

```
Estilo común: banner promocional horizontal con fotografía de producto a la DERECHA (55%) y a la IZQUIERDA (45%) un fondo con degradado de #4C1D95 a #7C3AED con formas orgánicas ámbar #F59E0B suaves; en la zona izquierda solo el texto indicado, en blanco, sans serif gruesa, grande; un rayo ámbar pequeño como detalle. Esquinas redondeadas de 24 px. Sin marcas, sin logos de cines, tiendas ni fabricantes.
```

| Archivo | Promo (semilla) | Texto exacto | Escena de la derecha |
|---|---|---|---|
| `promo-cine.png` | «Descuento en Cine» | `"2x1"` y debajo `"en el cine"` | dos entradas de cine doradas y un balde de palomitas de maíz a rayas violetas y blancas |
| `promo-comida.png` | «Comida Rápida» | `"20%"` y debajo `"en combos"` | una hamburguesa, papas fritas y un refresco sobre una bandeja, con luz cálida |
| `promo-ropa.png` | «Tienda de Ropa» | `"Envío gratis"` y debajo `"en ropa"` | una pila doblada de prendas en tonos violeta, crema y ámbar junto a una bolsa de compras lisa |
| `promo-tecnologia.png` | «Tecnología» | `"15% OFF"` y debajo `"en accesorios"` | audífonos inalámbricos, un cargador y una funda de teléfono sobre una superficie violeta brillante, sin marcas |

---

## 6. Metas de ahorro

- **Generar:** 1024×1024 · **Final:** 256×256, PNG **transparente**.
- **Uso:** el ícono de cada meta en `src/views/metas/PantallaMetas.tsx:57` y el selector de `PantallaCrearMeta.tsx`. Se agrega un campo `imagen` o se mapea el `icono` de `backend/db/003_metas_migration.sql`.

Plantilla común (reemplazar `{OBJETO}`):

```
Render 3D semirrealista estilo ícono de app: {OBJETO}, centrado ocupando el 70% del lienzo, apoyado sobre una pequeña pila de monedas doradas ámbar #F59E0B, detalles en violeta #7C3AED y violeta claro #EDE9FE, iluminación de estudio suave, sombra elíptica difusa debajo. Fondo completamente transparente (PNG con canal alfa). Sin texto, sin marcas. Misma cámara, escala y luz que el resto de la serie de metas.
```

| Archivo | `icono` actual | `{OBJETO}` |
|---|---|---|
| `meta-viaje.png` | `airplane` | un avión de pasajeros pequeño y redondeado con una maleta al lado |
| `meta-tecnologia.png` | `laptop` | una laptop abierta con la pantalla violeta claro |
| `meta-ahorro.png` | `piggy-bank` (por defecto) | una alcancía de cerdito violeta con una moneda entrando por la ranura |
| `meta-casa.png` | — | una casita con techo violeta y una llave dorada |
| `meta-estudios.png` | — | un birrete de graduación con libros apilados |
| `meta-vehiculo.png` | — | una moto urbana pequeña y redondeada |

---

## 7. Operaciones

- **Generar:** 1024×1024 · **Final:** 600×600, PNG **transparente**.

| Archivo | Uso | Prompt |
|---|---|---|
| `operacion-exitosa.png` | `PantallaComprobante.tsx` y `src/components/SuccessReceipt.tsx`, arriba del comprobante | `Ilustración 3D semirrealista: un círculo violeta #7C3AED grande y brillante con un check blanco grueso, rodeado de confeti ámbar #F59E0B y violeta claro, y un rayo ámbar pequeño que sale por la derecha; sombra elíptica suave debajo. Fondo transparente, sin texto.` |
| `operacion-fallida.png` | Error al transferir o pagar | `Ilustración plana con volumen suave: un círculo rojo suave #DC2626 con una equis blanca, junto a un teléfono inclinado con la pantalla violeta claro; sombra suave debajo. Fondo transparente, sin texto.` |
| `marco-qr.png` | `PantallaCobrar.tsx` (detrás del QR que dibuja la app) y `PantallaEscanearQR.tsx` (guía del visor) | `Marco cuadrado para código QR: cuatro esquinas en forma de L con trazo grueso redondeado en degradado de #7C3AED a #F59E0B, con un pequeño rayo ámbar centrado arriba; el centro completamente vacío y transparente. Fondo transparente (PNG con alfa), sin texto, sin ningún código QR dentro.` |

---

## 8. Estados vacíos

- **Generar:** 1024×1024 · **Final:** 600×600, PNG **transparente**.

Plantilla común (reemplazar `{ESCENA}`):

```
Ilustración plana minimalista para el estado vacío de una app móvil, estilo ícono de línea amable: trazo de 3 px en violeta #7C3AED, rellenos blancos y violeta claro #EDE9FE, algún detalle ámbar #F59E0B, sombra elíptica suave gris #DCE3E9 debajo. Escena: {ESCENA}. Composición centrada y simple, con mucho aire. Fondo transparente (PNG con alfa), sin texto, sin personas.
```

| Archivo | Vista | `{ESCENA}` |
|---|---|---|
| `vacio-historial.png` | `src/views/inicio/PantallaHistorial.tsx` | un recibo en blanco con dos flechas (entrada y salida) a un lado |
| `vacio-notificaciones.png` | `src/views/inicio/PantallaNotificaciones.tsx` | una campana con un check ámbar pequeño |
| `vacio-favoritos.png` | `src/views/contactos/PantallaFavoritos.tsx` | una tarjeta de contacto con un corazón de contorno y un signo + |
| `vacio-metas.png` | `src/views/metas/PantallaMetas.tsx` | una alcancía de cerdito vacía con una bandera de meta pequeña |
| `vacio-promociones.png` | `src/views/promociones/PantallaPromociones.tsx` | un ticket de descuento con borde troquelado y el signo % |

---

## 11. Catálogo de servicios, recargas y promociones nuevas

Imágenes para que el pago de servicios y la recarga se vean como un catálogo (igual que los accesos con imagen
de CrucePass). Todas van **dentro del proyecto**, en su subcarpeta por tipo.

### 11.1 Categorías de servicios — `assets/images/servicios/`

- **Generar:** 1024×1024 · **Final:** 256×256, PNG **transparente**.
- **Uso:** grilla de categorías arriba de la lista en `src/views/operaciones/PantallaServicios.tsx` y
  la imagen de cada empresa según su categoría (catálogo `src/ui/imagenes.ts`).

Plantilla común (reemplazar `{OBJETO}`):

```
Render 3D semirrealista estilo ícono de app: {OBJETO}, centrado ocupando el 70% del lienzo, apoyado sobre una pequeña base circular violeta claro #EDE9FE con borde violeta #7C3AED, un pequeño rayo ámbar #F59E0B como detalle brillante, iluminación de estudio suave, sombra elíptica difusa debajo. Fondo completamente transparente (PNG con canal alfa). Sin texto, sin marcas. Misma cámara, escala y luz que el resto de la serie de servicios (y que la serie de metas).
```

| Archivo | Categoría (`Servicios.categoria`) | `{OBJETO}` |
|---|---|---|
| `servicio-luz.png` | `luz` | una bombilla encendida con un brillo cálido ámbar y un enchufe |
| `servicio-agua.png` | `agua` | una gota de agua grande y brillante con un pequeño grifo plateado |
| `servicio-gas.png` | `gas` | un balón de gas doméstico redondeado violeta con una llama azul pequeña |
| `servicio-internet.png` | `internet` | un router wifi redondeado con ondas de señal violetas |
| `servicio-telefonia.png` | `telefonia` | un teléfono celular con burbujas de llamada y señal |
| `servicio-cable.png` | `cable` | un televisor plano pequeño con una antena y un control remoto |

### 11.2 Recarga de celular — `assets/images/ilustraciones/recarga-celular.png`

- **Generar:** 1024×1024 · **Final:** 600×600, PNG **transparente**. Misma serie que las ilustraciones de bienvenida.
- **Uso:** cabecera de la hoja en `src/views/operaciones/PantallaRecargaCelular.tsx`.

```
Render 3D semirrealista: un teléfono celular violeta #7C3AED de frente con la pantalla violeta claro, y desde abajo sube una flecha circular ámbar #F59E0B con monedas doradas pequeñas que entran a la pantalla, destellos ámbar. Centrado, ocupando el 75% del lienzo, iluminación de estudio suave, sombra elíptica difusa. Fondo completamente transparente (PNG con canal alfa). Sin texto, sin marcas, sin logos de operadores.
```

### 11.3 Promociones nuevas — `assets/images/promociones/`

Mismo estilo común de la sección 5 (banner 2:1, texto a la izquierda, foto a la derecha). Final 1000×500.

| Archivo | Promo (semilla) | Texto exacto | Escena de la derecha |
|---|---|---|---|
| `promo-pizza.png` | «Pizzería 2x1» | `"2x1"` y debajo `"en pizzas"` | dos pizzas medianas humeantes con queso fundido sobre tablas de madera, luz cálida |
| `promo-cafe.png` | «Café gratis» | `"Café"` y debajo `"gratis"` | un vaso de café frío con hielo y crema junto a granos de café, sin logos ni marcas en el vaso |


---


## 12. Estados vacíos de las pantallas nuevas

Mismo tamaño y plantilla común de la sección 8 (1024×1024 → 600×600, PNG **transparente**, sin texto ni marcas).

| Archivo | Vista | `{ESCENA}` |
|---|---|---|
| `vacio-reclamos.png` | `src/views/soporte/PantallaReclamos.tsx` | un sobre abierto con una tarjeta de mensaje y un check ámbar pequeño en un círculo |
| `vacio-estadisticas.png` | `src/views/estadisticas/PantallaEstadisticas.tsx` | un gráfico de barras con las barras vacías de contorno y una lupa pequeña a un lado |

Estado: **hechas e integradas** en `assets/images/vacios/` (un commit cada una) y en el catálogo `src/ui/imagenes.ts` (`vacios.reclamos`, `vacios.estadisticas`).

---

## 9. Checklist al recibir las imágenes

- [x] Los nombres coinciden; las rutas se ordenaron por tipo en `assets/images/<tipo>/` (marca, cabeceras, tarjetas, ilustraciones, promociones, metas, servicios, vacios), con el catálogo `src/ui/imagenes.ts` y `app.json` apuntando a `assets/images/marca/`.
- [x] Ninguna imagen usa el morado `#742384` ni el turquesa `#00CBB2`; todas son violeta `#7C3AED` / `#4C1D95` + ámbar `#F59E0B` (revisado en las capturas de `docs/capturas/app/`).
- [x] No hay marcas reales (Yape, bancos, Visa, Mastercard), números de tarjeta reales, QR escaneables reales ni rostros identificables; los operadores y empresas de servicios también son ficticios (migración `008`).
- [x] Los únicos textos son «FlashPay», «Tu billetera digital, al instante», «Paga fácil, paga con FlashPay», «•••• 4821» y los textos de las promociones, sin errores.
- [x] Las series (metas y bienvenida) tienen la misma cámara, escala y luz.
- [x] Los PNG transparentes no tienen fondo blanco ni cuadriculado falso (comprobado: esquinas con alfa 0 en ilustraciones, metas, servicios y vacíos; se ven bien también en el tema oscuro).
- [x] Las cabeceras dejan libre la zona izquierda y la curva inferior se funde con el fondo.
- [x] Se actualizó `src/utils/theme.ts` a la paleta nueva antes de integrar las imágenes (hoy los colores salen de `tailwind.config.js` y `src/ui/paletas.ts`).
- [x] Ninguna imagen pesa más de 500 KB (comprobado con `find assets -size +500k`).

## 10. Optimización

- Cabeceras, tarjeta y promociones: **WebP con calidad 80** o PNG cuantizado (`pngquant --quality 70-85`); objetivo, menos de 300 KB.
- Bienvenida y operaciones: PNG o WebP con alfa de 600–800 px; objetivo, menos de 150 KB.
- Metas: PNG con alfa de 256×256; objetivo, menos de 60 KB.
- `icon.png` sin alfa, 1024×1024; adaptativo de 1024² con alfa.
- Las imágenes de promociones viven en el backend (`backend/public/img/`); la app solo guarda las de marca, bienvenida, metas, operaciones y estados vacíos.
