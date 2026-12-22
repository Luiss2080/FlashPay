/** Reglas de una contraseña nueva. Las mismas están en la app (src/utils/reglasClave.ts). */
export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 72; // bcrypt solo usa los primeros 72 bytes

/** Devuelve el motivo por el que la contraseña no sirve, o null si cumple todo. */
export function passwordProblem(password: unknown): string | null {
  if (typeof password !== "string") return "La contraseña nueva no es válida";
  if (password.length < MIN_PASSWORD)
    return `La contraseña nueva debe tener al menos ${MIN_PASSWORD} caracteres`;
  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD)
    return `La contraseña nueva no puede pasar de ${MAX_PASSWORD} caracteres`;
  if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(password))
    return "La contraseña nueva debe tener al menos una letra";
  if (!/\d/.test(password)) return "La contraseña nueva debe tener al menos un número";
  return null;
}
