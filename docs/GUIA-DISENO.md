# Guía de diseño de FlashPay

FlashPay sigue la forma de CrucePass: cabecera de marca con imagen o degradado, hojas que se montan encima, íconos en cuadrados con degradado y animaciones suaves que respetan «reducir movimiento». Todo con React Native y Tailwind (NativeWind 4), íconos vectoriales y sin emojis.

Capturas actuales en [`docs/capturas/app/`](capturas/app/): celular 412 × 915 y tablet 820 × 1180, en tema claro y oscuro.

## Colores

Los colores que cambian con el tema son variables (`--fondo`, `--tinta`, …) definidas en [`src/ui/paletas.ts`](../src/ui/paletas.ts) y copiadas en `global.css`; `tailwind.config.js` las usa como `rgb(var(--x) / <alpha-value>)`. Una prueba comprueba que los dos archivos coinciden y que todo texto tiene contraste AA (4,5:1).

| Clase | Claro | Oscuro | Uso |
|---|---|---|---|
| `bg-fondo` | `#F1F4F7` | `#0F0D1A` | Fondo de las pantallas |
| `bg-superficie` | `#FFFFFF` | `#1B172A` | Hojas, tarjetas, barra inferior |
| `text-tinta` | `#0E1B2C` | `#ECE9F5` | Texto principal |
| `text-gris` | `#5E6B78` | `#A9A3BE` | Texto secundario |
| `border-linea` | `#DCE3E9` | `#342D4A` | Separadores y bordes |
| `text-marca` | `#7C3AED` | `#B79CFF` | Enlaces y acentos |
| `bg-marca-suave` / `bg-marca-tinte` | `#EDE9FE` / `#F5F3FF` | `#2E1F57` / `#231A40` | Fondos de chips e íconos |
| `text-exito` / `text-peligro` | `#15803D` / `#B91C1C` | `#4ADE80` / `#F87171` | Ingresos, errores |

Fijos en los dos temas: `marca-fijo` (`#7C3AED`), `marca-oscuro`, `marca-intenso`, `ambar` (`#F59E0B`) con `text-sobreAmbar`, y `peligro-fijo` / `exito-fijo`: son rellenos con texto blanco encima. Las cabeceras usan siempre el degradado violeta.

En código que no acepta `className` (colores de íconos, `RefreshControl`, `Switch`) usa `const { paleta } = useTema()` y `paleta.gris`, `paleta.marca`, etc. No escribas colores en hex dentro de las pantallas.

## Texto

- Importa `Text` desde `src/components/ui/Texto` (no desde `react-native`): aplica el **tamaño de texto** de Preferencias (Normal 1, Grande 1,12, Muy grande 1,25) y el escalado por ancho (0,92 a 1,08 respecto de 412 px).
- Tamaños: `text-titulo` (20), `text-seccion` (17), `text-cuerpo` (14), `text-nota` (12) o `text-[Npx]`. Botones y títulos en tipo oración, textos en tú.

## Medidas

Radios `rounded-tarjeta` 24, `rounded-boton` 18, `rounded-campo` 16, `rounded-pildora`; sombra `shadow-suave` (0 4 16 al 7 %). Toques de 44 px como mínimo. En tablet (≥ 768 px) el contenido va centrado (`max-w-contenido` 960, `max-w-formulario` 720) y las listas pasan a 2 columnas con `useDiseno()`.

## Componentes (`src/components/ui/`)

`Pantalla` (marco con cabecera y scroll), `EncabezadoApp` + `BotonRedondo`, `Hoja`, `TituloSeccion`, `IconoMarca`, `AccesoRapido`, `Campo`, `Buscador`, `Chips`, `SelectorTarjetas` (opciones en tarjetas, como Tema y Tamaño del texto), `BotonDegradado`, `OpcionHoja`/`HojaApp`, `DialogoApp` y `useDialogos()` (`avisar`, `confirmar`, `opciones`, `toast`), `Aviso` (vacío, error y reintento), `CargandoLista`/`Skeleton`, `FilaMovimiento`, `FilaInterruptor`, `FilaDeslizable`, `Graficos`, `ContadorAnimado`, `Aparece` y `Pulsa` (animaciones).

## Accesibilidad

Todo lo tocable lleva `accessibilityRole` y `accessibilityLabel` en español; los grupos de opciones usan `radiogroup`/`radio` con `selected`. Las animaciones se apagan con «reducir movimiento». Falta una revisión con TalkBack en un teléfono físico.
