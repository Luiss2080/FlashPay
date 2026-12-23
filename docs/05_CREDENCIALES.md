# 05. Credenciales de prueba

Cuentas de los seeders (solo desarrollo; la contraseña se guarda con bcrypt). En el login hay botones de acceso rápido con estas cuentas:

| Cuenta | Correo | Contraseña |
| --- | --- | --- |
| Luis (con metas) | `admin@flashpay.com` | `123456` |
| Juan (para recibir) | `juan@flashpay.com` | `123456` |

## Autenticación

No hay contraseña maestra. `POST /auth/login` verifica con bcrypt y devuelve un JWT (HS256, 12 h) que la app envía como `Authorization: Bearer <token>` en todas las rutas `/api`. Tras 5 intentos fallidos con un correo (o 20 desde una IP) en 15 minutos responde 429. Si olvidaste la contraseña, usa «¿Olvidaste tu contraseña?»: en desarrollo el código de 6 dígitos aparece en la app y en la consola del backend.

Define `JWT_SECRET` en `backend/.env` (obligatorio con `NODE_ENV=production`).
