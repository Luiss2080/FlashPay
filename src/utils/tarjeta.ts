/** Validaciones de tarjeta para el depósito (no se guardan ni se envían los datos completos). */

/** Algoritmo de Luhn: true si el número de tarjeta es válido. */
export function tarjetaValida(numero: string): boolean {
  const d = numero.replace(/\D/g, "");
  if (d.length < 13 || d.length > 19) return false;
  let suma = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    suma += n;
  }
  return suma % 10 === 0;
}

/** Vencimiento «MM/AA» que no haya pasado. */
export function vencimientoValido(texto: string, hoy = new Date()): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(texto.trim());
  if (!m) return false;
  const mes = Number(m[1]);
  const anio = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return false;
  return anio > hoy.getFullYear() || (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1);
}

/** «4111111111111111» → «4111 1111 1111 1111». */
export const formatoTarjeta = (t: string) => t.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");

/** «0127» → «01/27». */
export const formatoVencimiento = (t: string) => {
  const d = t.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
