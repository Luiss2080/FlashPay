/** Contenido del QR de cobro de FlashPay. */
export type CobroQR = { app: "flashpay"; id: number; name: string; phone?: string; amount: number };

/** Arma el texto del QR de cobro (JSON corto). */
export function crearQRCobro(usuario: { id_usuario: number; nombre: string; telefono?: string }, monto: number | null): string {
  const datos: CobroQR = {
    app: "flashpay",
    id: usuario.id_usuario,
    name: usuario.nombre,
    phone: usuario.telefono || undefined,
    amount: monto ?? 0,
  };
  return JSON.stringify(datos);
}

/** Lee un QR de cobro de FlashPay. Devuelve null si el texto no es uno (puede ser un código de comercio). */
export function leerQRCobro(texto: string): CobroQR | null {
  try {
    const datos = JSON.parse(texto);
    if (datos && datos.app === "flashpay" && typeof datos.id === "number") {
      const monto = Number(datos.amount);
      return {
        app: "flashpay",
        id: datos.id,
        name: String(datos.name ?? ""),
        phone: datos.phone ? String(datos.phone) : undefined,
        amount: Number.isFinite(monto) && monto > 0 ? monto : 0,
      };
    }
  } catch {
    // No es JSON: se trata como código de comercio.
  }
  return null;
}
