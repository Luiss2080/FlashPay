/** «Buenos días», «Buenas tardes» o «Buenas noches» según la hora. */
export function saludo(fecha: Date): string {
  const hora = fecha.getHours();
  if (hora >= 5 && hora < 12) return "Buenos días";
  if (hora >= 12 && hora < 19) return "Buenas tardes";
  return "Buenas noches";
}
