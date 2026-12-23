/** true si un 401 significa «tu sesión venció» (rutas /api con token; no el login). */
export const esSesionVencida = (status: number | undefined, url: string | undefined, conToken: boolean) =>
  status === 401 && conToken && !!url && !/\/auth\//.test(url);
