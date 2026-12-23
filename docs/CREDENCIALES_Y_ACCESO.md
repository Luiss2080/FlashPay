# Credenciales y acceso

- **Cuentas de prueba:** `admin@flashpay.com` y `juan@flashpay.com`, contraseña `123456` (solo desarrollo; guardadas con bcrypt).
- No existe contraseña maestra: cada usuario entra con su propia contraseña. Las sesiones usan un JWT firmado (`JWT_SECRET`, ver `backend/.env.example`).

## Base de datos

- **Host:** localhost · **Usuario:** root · **Base:** `flashpay`

## Recuperar una contraseña

Usa «¿Olvidaste tu contraseña?» en el ingreso: pide un código de 6 dígitos (vence en 15 minutos, 5 intentos). Sin servicio de correo, en desarrollo el código se muestra en la app y en la consola del backend; en producción hay que conectar un servicio de correo.
