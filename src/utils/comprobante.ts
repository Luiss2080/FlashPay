import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { colors } from "./theme";

/** Escapa texto para insertarlo en HTML (nombres y mensajes vienen del usuario). */
export function escaparHtml(texto: unknown): string {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type DatosComprobante = {
  titulo: string;
  monto: string;
  filas: { etiqueta: string; valor: string }[];
};

/** HTML del comprobante en PDF, con la marca de FlashPay. */
export function htmlComprobante({ titulo, monto, filas }: DatosComprobante): string {
  const detalle = filas
    .filter((f) => f.valor)
    .map(
      (f) =>
        `<tr><td class="et">${escaparHtml(f.etiqueta)}</td><td class="va">${escaparHtml(f.valor)}</td></tr>`,
    )
    .join("");
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8" />
<style>
  body { font-family: Helvetica, Arial, sans-serif; margin: 0; color: #0E1B2C; }
  .cab { background: linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary}); color: #fff; padding: 32px 40px; }
  .marca { font-size: 28px; font-weight: 800; } .marca span { color: ${colors.secondary}; }
  .tit { margin-top: 6px; font-size: 16px; opacity: .9; }
  .monto { margin: 28px 40px 8px; padding: 24px; border-radius: 18px; background: #F1F4F7; text-align: center; }
  .monto small { display: block; color: #5E6B78; font-size: 13px; }
  .monto b { font-size: 36px; color: ${colors.primaryDark}; }
  table { width: calc(100% - 80px); margin: 8px 40px; border-collapse: collapse; }
  td { padding: 12px 0; border-bottom: 1px solid #DCE3E9; font-size: 14px; }
  .et { color: #5E6B78; } .va { text-align: right; font-weight: 700; }
  .pie { margin: 32px 40px; font-size: 12px; color: #5E6B78; text-align: center; }
</style></head><body>
  <div class="cab"><div class="marca">Flash<span>Pay</span></div><div class="tit">${escaparHtml(titulo)}</div></div>
  <div class="monto"><small>Monto</small><b>${escaparHtml(monto)}</b></div>
  <table>${detalle}</table>
  <div class="pie">Este comprobante confirma la operación realizada con FlashPay.</div>
</body></html>`;
}

/** Genera el PDF y abre el menú de compartir del sistema. Lanza un error si falla. */
export async function compartirComprobantePdf(datos: DatosComprobante): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html: htmlComprobante(datos) });
  if (!(await Sharing.isAvailableAsync())) throw new Error("Compartir no está disponible");
  await Sharing.shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf", dialogTitle: datos.titulo });
}
