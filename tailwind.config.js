/**
 * Tailwind (NativeWind) con los tokens de diseño de FlashPay al estilo CrucePass:
 * violeta de marca, ámbar de acento, fondo claro #F1F4F7, radios 24 / 18 / 999
 * y la sombra suave 0 4 16 #0E1B2C al 7 %. Mismos valores que src/ui/tokens.ts.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ["./App.tsx", "./index.ts", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        marca: {
          DEFAULT: "#7C3AED",
          oscuro: "#4C1D95",
          intenso: "#6D28D9",
          claro: "#8B5CF6",
          suave: "#EDE9FE",
          tinte: "#F5F3FF",
        },
        ambar: {
          DEFAULT: "#F59E0B",
          oscuro: "#B45309",
          claro: "#FCD34D",
          suave: "#FEF3C7",
        },
        sobreAmbar: "#2E1065",
        fondo: "#F1F4F7",
        tinta: "#0E1B2C",
        gris: "#5E6B78",
        linea: "#DCE3E9",
        exito: { DEFAULT: "#15803D", suave: "#DCFCE7" },
        peligro: { DEFAULT: "#DC2626", suave: "#FEE2E2" },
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
