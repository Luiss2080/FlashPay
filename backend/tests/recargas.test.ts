import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

const query = vi.fn();
vi.mock("../src/config/db", () => ({
  pool: { query: (...a: any[]) => query(...a), getConnection: async () => ({}) },
  checkConnection: async () => {},
}));

import { app } from "../src/app";
import { signToken } from "../src/utils/auth";
import { MAX_PENDIENTES, nuevoCodigo } from "../src/controllers/recargasController";

const auth = `Bearer ${signToken(7)}`;
const FOTO = "data:image/png;base64,iVBORw0KGgo=";

beforeEach(() => query.mockReset());

const responder = (abiertas = 0) =>
  query.mockImplementation(async (sql: string, params: any[]) => {
    if (/COUNT\(\*\)/.test(sql)) return [[{ n: abiertas }]];
    if (/INSERT INTO RecargasPendientes/.test(sql)) return [{ insertId: 4 }];
    if (/WHERE id_recarga = \?/.test(sql)) return [[{ id_recarga: 4, codigo: "12345678", estado: "pendiente" }]];
    return [[]];
  });

describe("recargas pendientes", () => {
  it("el código lo genera el servidor (8 dígitos) y el saldo no se toca", async () => {
    responder();
    const res = await request(app).post("/api/deposit/pending").set("Authorization", auth).send({ metodo: "codigo", monto: 50, codigo: "11111111" });
    expect(res.status).toBe(201);
    const insert = query.mock.calls.find((c) => /INSERT INTO RecargasPendientes/.test(c[0]))!;
    expect(insert[1][0]).toBe(7);
    expect(insert[1][3]).toMatch(/^[1-9]\d{7}$/);
    expect(insert[1][3]).not.toBe("11111111");
    expect(query.mock.calls.some((c) => /saldo/.test(c[0]))).toBe(false);
  });

  it("nuevoCodigo siempre da 8 dígitos", () => {
    for (let i = 0; i < 200; i++) expect(nuevoCodigo()).toMatch(/^[1-9]\d{7}$/);
  });

  it("el voucher exige una foto de imagen válida", async () => {
    for (const foto of [undefined, "hola", "data:text/html;base64,PGI+", "data:image/png;base64," + "A".repeat(2_900_000)]) {
      const res = await request(app).post("/api/deposit/pending").set("Authorization", auth).send({ metodo: "voucher", monto: 50, foto });
      expect(res.status).toBe(400);
    }
    responder();
    const ok = await request(app).post("/api/deposit/pending").set("Authorization", auth).send({ metodo: "voucher", monto: 50, foto: FOTO });
    expect(ok.status).toBe(201);
  });

  it("rechaza método o monto inválidos y el exceso de recargas abiertas", async () => {
    for (const cuerpo of [{ metodo: "tarjeta", monto: 10 }, { metodo: "codigo", monto: 0 }, { metodo: "codigo", monto: 999999 }]) {
      expect((await request(app).post("/api/deposit/pending").set("Authorization", auth).send(cuerpo)).status).toBe(400);
    }
    responder(MAX_PENDIENTES);
    const res = await request(app).post("/api/deposit/pending").set("Authorization", auth).send({ metodo: "codigo", monto: 10 });
    expect(res.status).toBe(409);
  });

  it("solo se cancelan las recargas propias en espera", async () => {
    query.mockResolvedValue([{ affectedRows: 0 }]);
    const res = await request(app).delete("/api/deposit/pending/9").set("Authorization", auth);
    expect(res.status).toBe(404);
    expect(query.mock.calls[0][1]).toEqual([9, 7]);
  });

  it("la lista nunca devuelve la foto", async () => {
    query.mockResolvedValue([[]]);
    await request(app).get("/api/deposit/pending").set("Authorization", auth);
    expect(query.mock.calls[0][0]).not.toMatch(/foto/);
  });
});
