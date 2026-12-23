import { test } from "node:test";
import assert from "node:assert/strict";

import { agruparPorFecha, errorCodigoCliente, errorMonto, fechaCorta, grupoFecha, leerMonto, MONTO_MAXIMO, soles } from "../utils/formato";

test("soles da dos decimales y acepta textos", () => {
  assert.equal(soles(1234.5), "S/ 1,234.50");
  assert.equal(soles("7"), "S/ 7.00");
  assert.equal(soles("abc"), "S/ 0.00");
  assert.equal(soles(null), "S/ 0.00");
});

test("leerMonto acepta coma o punto con hasta 2 decimales", () => {
  assert.equal(leerMonto("25,50"), 25.5);
  assert.equal(leerMonto(" 10 "), 10);
  for (const malo of ["", "0", "-5", "1.234", "1e3", "abc", "5."]) assert.equal(leerMonto(malo), null, malo);
});

test("errorMonto explica qué falta y respeta el máximo", () => {
  assert.equal(errorMonto(""), "Escribe el monto");
  assert.equal(errorMonto("x"), "Escribe un monto válido");
  assert.match(errorMonto(String(MONTO_MAXIMO + 1)) ?? "", /máximo/);
  assert.match(errorMonto("2001", 2000) ?? "", /2,000\.00/);
  assert.equal(errorMonto("2000", 2000), undefined);
});

test("errorCodigoCliente usa las mismas reglas que el backend", () => {
  assert.equal(errorCodigoCliente("SUM-1234"), undefined);
  assert.equal(errorCodigoCliente("12 34 56"), undefined);
  assert.ok(errorCodigoCliente(""));
  assert.ok(errorCodigoCliente("12"));
  assert.ok(errorCodigoCliente("a".repeat(31)));
  assert.ok(errorCodigoCliente("12;DROP"));
});

test("grupoFecha y agruparPorFecha ordenan por Hoy, Ayer, Esta semana y mes", () => {
  const hoy = new Date(2026, 11, 23, 15, 0);
  assert.equal(grupoFecha(new Date(2026, 11, 23, 8), hoy), "Hoy");
  assert.equal(grupoFecha(new Date(2026, 11, 22, 23), hoy), "Ayer");
  assert.equal(grupoFecha(new Date(2026, 11, 19), hoy), "Esta semana");
  assert.match(grupoFecha(new Date(2026, 10, 2), hoy), /^Noviembre( de)? 2026$/i);
  assert.equal(grupoFecha("no es fecha", hoy), "Sin fecha");
  const grupos = agruparPorFecha([new Date(2026, 11, 23), new Date(2026, 11, 23, 1), new Date(2026, 11, 22)], (x) => x, hoy);
  assert.deepEqual(grupos.map((g) => [g.titulo, g.items.length]), [["Hoy", 2], ["Ayer", 1]]);
  assert.equal(fechaCorta("mal"), "");
});
