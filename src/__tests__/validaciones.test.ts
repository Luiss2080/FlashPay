import { test } from "node:test";
import assert from "node:assert/strict";

import { formatoTarjeta, formatoVencimiento, tarjetaValida, vencimientoValido } from "../utils/tarjeta";
import { codigoCompleto, erroresCambioClave, erroresRestablecer, limpiarCodigo, REGLAS_CLAVE } from "../utils/reglasClave";
import { crearQRCobro, leerQRCobro } from "../utils/qr";
import { getInitials } from "../utils/avatarUtils";
import { saludo } from "../utils/saludo";
import { esSesionVencida } from "../services/sesion";

test("tarjeta: Luhn, vencimiento y formato", () => {
  assert.equal(tarjetaValida("4111 1111 1111 1111"), true);
  assert.equal(tarjetaValida("4111 1111 1111 1112"), false);
  assert.equal(tarjetaValida("1234"), false);
  const hoy = new Date(2026, 11, 23);
  assert.equal(vencimientoValido("12/26", hoy), true);
  assert.equal(vencimientoValido("11/26", hoy), false);
  assert.equal(vencimientoValido("13/30", hoy), false);
  assert.equal(formatoTarjeta("4111111111111111"), "4111 1111 1111 1111");
  assert.equal(formatoVencimiento("1229"), "12/29");
});

test("contraseña nueva: reglas iguales al backend", () => {
  assert.equal(REGLAS_CLAVE.every((r) => r.cumple("Clave2026")), true);
  assert.deepEqual(erroresCambioClave("Vieja123", "Nueva2026", "Nueva2026"), {});
  assert.match(erroresCambioClave("Vieja123", "Vieja123", "Vieja123").nueva ?? "", /distinta/);
  assert.match(erroresCambioClave("", "corta", "otra").nueva ?? "", /8 caracteres/);
  assert.deepEqual(erroresRestablecer("Nueva2026", "Nueva2026"), {});
  assert.match(erroresRestablecer("solotexto", "solotexto").nueva ?? "", /número/);
  assert.match(erroresRestablecer("Nueva2026", "Nueva2027").confirmar ?? "", /no coinciden/);
});

test("código de recuperación: solo 6 dígitos", () => {
  assert.equal(limpiarCodigo("12 34-56 78"), "123456");
  assert.equal(codigoCompleto("123456"), true);
  assert.equal(codigoCompleto("12345"), false);
});

test("QR de cobro: ida y vuelta, y rechaza lo que no es de FlashPay", () => {
  const texto = crearQRCobro({ id_usuario: 1, nombre: "Luis", telefono: "987654321" }, 25.5);
  const qr = leerQRCobro(texto);
  assert.equal(qr?.id, 1);
  assert.equal(qr?.amount, 25.5);
  assert.equal(leerQRCobro("https://otro.sitio"), null);
  assert.equal(leerQRCobro('{"app":"otra","id":1}'), null);
});

test("iniciales y saludo", () => {
  assert.equal(getInitials("Luis Admin"), "LA");
  assert.equal(saludo(new Date(2026, 0, 1, 9)), "Buenos días");
  assert.equal(saludo(new Date(2026, 0, 1, 15)), "Buenas tardes");
  assert.equal(saludo(new Date(2026, 0, 1, 22)), "Buenas noches");
});

test("sesión vencida: solo un 401 de /api con token", () => {
  assert.equal(esSesionVencida(401, "/api/home-data", true), true);
  assert.equal(esSesionVencida(401, "/auth/login", true), false);
  assert.equal(esSesionVencida(401, "/api/home-data", false), false);
  assert.equal(esSesionVencida(400, "/api/transfer", true), false);
});
