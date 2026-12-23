/**
 * Tailwind (NativeWind) con los tokens de diseño de FlashPay al estilo CrucePass:
 * violeta de marca, ámbar de acento, fondo claro #F1F4F7, radios 24 / 18 / 999
 * y la sombra suave 0 4 16 #0E1B2C al 7 %. Mismos valores que src/ui/tokens.ts.
 * @type {import('tailwindcss').Config}
 */
/** Color que cambia con el tema: sale de las variables de src/ui/paletas.ts. */
const tema = (nombre) => `rgb(var(--${nombre}) / <alpha-value>)`;

module.exports = {
  // El tema lo elige la persona en Preferencias (Claro / Oscuro / Sistema): src/ui/tema.tsx.
  darkMode: "class",
  content: ["./App.tsx", "./index.ts", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Fijos (rellenos de marca con texto blanco encima) y variables según el tema.
        marca: {
          DEFAULT: tema("marca"),
          oscuro: "#4C1D95",
          intenso: "#6D28D9",
          claro: "#8B5CF6",
          suave: tema("marca-suave"),
          tinte: tema("marca-tinte"),
          borde: tema("marca-borde"),
          fijo: "#7C3AED",
        },
        ambar: {
          DEFAULT: "#F59E0B",
          oscuro: tema("ambar-oscuro"),
          claro: "#FCD34D",
          suave: tema("ambar-suave"),
        },
        sobreAmbar: "#2E1065",
        fondo: tema("fondo"),
        superficie: tema("superficie"),
        tinta: tema("tinta"),
        gris: tema("gris"),
        linea: tema("linea"),
        exito: { DEFAULT: tema("exito"), suave: tema("exito-suave"), fijo: "#15803D" },
        peligro: { DEFAULT: tema("peligro"), suave: tema("peligro-suave"), fijo: "#DC2626" },
      },
      borderRadius: {
        tarjeta: "24px",
        boton: "18px",
        campo: "16px",
        icono: "14px",
        pildora: "999px",
      },
      boxShadow: {
        suave: "0 4px 16px rgba(14, 27, 44, 0.07)",
        marca: "0 8px 24px rgba(76, 29, 149, 0.25)",
      },
      fontSize: {
        nota: ["12px", "16px"],
        cuerpo: ["14px", "20px"],
        seccion: ["17px", "22px"],
        titulo: ["20px", "26px"],
      },
      maxWidth: {
        contenido: "960px",
        formulario: "720px",
        hoja: "560px",
      },
    },
  },
  plugins: [],
};
