/** Reglas de la contraseña nueva; son las mismas que valida el backend (backend/src/utils/passwordRules.ts). */
export const MIN_CLAVE = 8;

export type Regla = { id: string; texto: string; cumple: (clave: string) => boolean };

export const REGLAS_CLAVE: Regla[] = [
  { id: "largo", texto: `Al menos ${MIN_CLAVE} caracteres`, cumple: (c) => c.length >= MIN_CLAVE },
  { id: "letra", texto: "Al menos una letra", cumple: (c) => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(c) },
  { id: "numero", texto: "Al menos un número", cumple: (c) => /\d/.test(c) },
];

/** Errores del formulario de cambio de contraseña, por campo. Vacío si todo está bien. */
export function erroresCambioClave(actual: string, nueva: string, confirmar: string) {
  const errores: { actual?: string; nueva?: string; confirmar?: string } = {};
  if (!actual) errores.actual = "Escribe tu contraseña actual";
  const incumplida = REGLAS_CLAVE.find((r) => !r.cumple(nueva));
  if (!nueva) errores.nueva = "Escribe la contraseña nueva";
  else if (incumplida) errores.nueva = `Falta: ${incumplida.texto.toLowerCase()}`;
  else if (nueva === actual) errores.nueva = "Debe ser distinta de la actual";
  if (!confirmar) errores.confirmar = "Repite la contraseña nueva";
  else if (confirmar !== nueva) errores.confirmar = "Las contraseñas no coinciden";
  return errores;
}
