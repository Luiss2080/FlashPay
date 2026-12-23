# 01. Introducción y especificaciones

## Descripción

FlashPay es un prototipo de billetera digital móvil con marca propia (violeta y ámbar), pensado para transferencias rápidas, cobros con QR, recargas, pagos de servicios, metas de ahorro y seguimiento de gastos.

## Stack tecnológico

- **App:** React Native 0.81 (Expo SDK 54) + TypeScript, NativeWind 4 (Tailwind) e íconos vectoriales (`@expo/vector-icons`, `react-native-svg`).
- **Backend:** Node.js + Express + TypeScript.
- **Base de datos:** MySQL con `mysql2` y migraciones automáticas.

## Características clave

- Ingreso con contraseña (freno de intentos) o biometría; recuperación de la contraseña con código de 6 dígitos.
- Transferencias por número y QR, cobro con QR, recargas de celular, pago de servicios y agregar saldo (tarjeta, código de pago, voucher, agente).
- Metas de ahorro, estadísticas, historial, notificaciones, contactos frecuentes, reclamos con seguimiento.
- Límites diarios y pausa de pagos que hace cumplir el servidor.
- Tema claro / oscuro / sistema y tamaño del texto ajustable; responsive en celular y tablet.
