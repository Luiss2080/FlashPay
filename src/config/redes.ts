/**
 * Perfiles de FlashPay en redes sociales. Pon aquí la URL de cada uno;
 * mientras quede vacía, el botón avisa «Muy pronto» en lugar de abrir un enlace.
 */
export type Red = { clave: string; etiqueta: string; icono: string; color: string; url: string };

export const REDES: Red[] = [
  { clave: "whatsapp", etiqueta: "WhatsApp", icono: "whatsapp", color: "#25D366", url: "" },
  { clave: "facebook", etiqueta: "Facebook", icono: "facebook-f", color: "#1877F2", url: "" },
  { clave: "instagram", etiqueta: "Instagram", icono: "instagram", color: "#E1306C", url: "" },
  { clave: "tiktok", etiqueta: "TikTok", icono: "tiktok", color: "#010101", url: "" },
  { clave: "x", etiqueta: "X", icono: "x-twitter", color: "#0F1419", url: "" },
];
