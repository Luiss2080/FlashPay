/**
 * Freno de intentos fallidos en memoria (login, códigos de recuperación).
 * Cada clave (p. ej. «login:correo» o «ip:1.2.3.4») guarda los fallos de la ventana;
 * al llegar al máximo, queda bloqueada hasta que pase la ventana.
 * Es por proceso: con varias instancias haría falta guardarlo en la base o en Redis.
 */
export type Freno = {
  /** Segundos que faltan si la clave está bloqueada; 0 si puede intentar. */
  espera: (clave: string) => number;
  fallo: (clave: string) => void;
  limpiar: (clave: string) => void;
  reiniciar: () => void;
};

export function crearFreno(maximo: number, ventanaMs: number, ahora: () => number = Date.now): Freno {
  const fallos = new Map<string, number[]>();
  const vigentes = (clave: string) => {
    const t = ahora();
    const lista = (fallos.get(clave) || []).filter((f) => t - f < ventanaMs);
    if (lista.length) fallos.set(clave, lista);
    else fallos.delete(clave);
    return lista;
  };
  return {
    espera(clave) {
      const lista = vigentes(clave);
      if (lista.length < maximo) return 0;
      return Math.max(1, Math.ceil((lista[0] + ventanaMs - ahora()) / 1000));
    },
    fallo(clave) {
      const lista = vigentes(clave);
      lista.push(ahora());
      fallos.set(clave, lista);
      // Limpieza para que el mapa no crezca sin fin.
      if (fallos.size > 10_000) for (const k of fallos.keys()) vigentes(k);
    },
    limpiar(clave) {
      fallos.delete(clave);
    },
    reiniciar() {
      fallos.clear();
    },
  };
}

/** Texto «X minutos» para el mensaje de espera. */
export function textoEspera(segundos: number): string {
  const min = Math.ceil(segundos / 60);
  return min <= 1 ? "1 minuto" : `${min} minutos`;
}

/** Login: 5 fallos por correo en 15 min; 20 por IP (varias cuentas desde un mismo lugar). */
export const frenoLogin = crearFreno(5, 15 * 60_000);
export const frenoIp = crearFreno(20, 15 * 60_000);
