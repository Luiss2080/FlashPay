import { test } from "node:test";
import assert from "node:assert/strict";

import { COLORES_TEMA, PALETAS, contraste, hexARgb, variablesDe } from "../ui/paletas";
import { escalar, factorAncho, factorTamano, medidasDeClase } from "../ui/escalaTexto";
import { leerAjustes, temaEfectivo } from "../ui/ajustesApariencia";
import { estadoRecarga, formatoCodigoPago, fotoParaEnviar } from "../utils/recargas";

test("las dos paletas tienen todos los colores y las variables en «R G B»", () => {
  for (const tema of ["claro", "oscuro"] as const) {
    for (const c of COLORES_TEMA) assert.match(PALETAS[tema][c], /^#[0-9A-F]{6}$/i, `${tema}.${c}`);
    assert.equal(variablesDe(tema)["--fondo"], hexARgb(PALETAS[tema].fondo));
  }
  assert.equal(hexARgb("#7C3AED"), "124 58 237");
});

test("contraste AA (4,5:1) del texto en los dos temas", () => {
  for (const tema of ["claro", "oscuro"] as const) {
    const p = PALETAS[tema];
    for (const fondo of [p.fondo, p.superficie]) {
      for (const texto of [p.tinta, p.gris, p.marca, p.exito, p.peligro]) {
        assert.ok(contraste(texto, fondo) >= 4.5, `${tema}: ${texto} sobre ${fondo} = ${contraste(texto, fondo).toFixed(2)}`);
      }
    }
    // Chips y estados: texto sobre su fondo suave.
    assert.ok(contraste(p.marca, p["marca-suave"]) >= 4.5, `${tema} marca/suave`);
    assert.ok(contraste(p["ambar-oscuro"], p["ambar-suave"]) >= 4.5, `${tema} ámbar/suave`);
    assert.ok(contraste(p.exito, p["exito-suave"]) >= 4.5, `${tema} éxito/suave`);
    assert.ok(contraste(p.peligro, p["peligro-suave"]) >= 4.5, `${tema} peligro/suave`);
  }
});

test("tamaño de texto: factores, ancho y lectura de clases", () => {
  assert.equal(factorTamano("normal"), 1);
  assert.ok(factorTamano("muy-grande") > factorTamano("grande"));
  assert.equal(factorTamano("otro"), 1);
  assert.equal(factorAncho(412), 1);
  assert.equal(factorAncho(320), 0.92);
  assert.equal(factorAncho(1200), 1.08);
  assert.equal(factorAncho(0), 1);
  assert.deepEqual(medidasDeClase("mt-1 text-[13.5px] leading-[19px] text-gris"), { fontSize: 13.5, lineHeight: 19 });
  assert.deepEqual(medidasDeClase("text-titulo font-extrabold"), { fontSize: 20, lineHeight: 26 });
  assert.deepEqual(medidasDeClase("text-tinta leading-5"), { fontSize: undefined, lineHeight: 20 });
  assert.deepEqual(medidasDeClase(undefined), {});
  assert.equal(escalar(14, 1.25), 17.5);
});

test("ajustes de apariencia guardados", () => {
  assert.deepEqual(leerAjustes(null), { apariencia: "sistema", tamano: "normal" });
  assert.deepEqual(leerAjustes('{"apariencia":"oscuro","tamano":"grande"}'), { apariencia: "oscuro", tamano: "grande" });
  assert.deepEqual(leerAjustes('{"apariencia":"rosa"}'), { apariencia: "sistema", tamano: "normal" });
  assert.deepEqual(leerAjustes("{dañado"), { apariencia: "sistema", tamano: "normal" });
  assert.equal(temaEfectivo("sistema", "dark"), "oscuro");
  assert.equal(temaEfectivo("sistema", null), "claro");
  assert.equal(temaEfectivo("claro", "dark"), "claro");
});

test("recargas: código legible, estados y foto del voucher", () => {
  assert.equal(formatoCodigoPago("67533111"), "6753 3111");
  assert.equal(estadoRecarga("acreditada").texto, "Acreditada");
  assert.equal(estadoRecarga("raro").texto, "En espera");
  assert.equal(fotoParaEnviar({ base64: "QUJD", mimeType: "image/png" }), "data:image/png;base64,QUJD");
  assert.equal(fotoParaEnviar({ uri: "data:image/jpeg;base64,QUJD" }), "data:image/jpeg;base64,QUJD");
  assert.equal(fotoParaEnviar({ uri: "file:///foto.jpg" }), null);
});

test("global.css tiene los mismos valores que paletas.ts (web y teléfono iguales)", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync("global.css", "utf8");
  const bloque = (selector: string) => css.slice(css.indexOf(`${selector} {`), css.indexOf("}", css.indexOf(`${selector} {`)));
  for (const [tema, selector] of [["claro", ":root"], ["oscuro", ".dark"]] as const) {
    for (const [k, v] of Object.entries(variablesDe(tema))) assert.ok(bloque(selector).includes(`${k}: ${v};`), `${selector} ${k}`);
  }
});
