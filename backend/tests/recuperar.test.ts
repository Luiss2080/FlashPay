import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

const query = vi.fn();
vi.mock("../src/config/db", () => ({
  pool: { query: (...a: any[]) => query(...a), getConnection: async () => ({}) },
  checkConnection: async () => {},
}));

import { app } from "../src/app";
import { hashCodigo, MAX_INTENTOS, frenoPedidos } from "../src/controllers/recuperarController";
import { frenoIp, frenoLogin, crearFreno } from "../src/utils/intentos";
import { hashPassword } from "../src/utils/auth";

beforeEach(() => {
  query.mockReset();
  frenoPedidos.reiniciar();
  frenoLogin.reiniciar();
  frenoIp.reiniciar();
});

/** Base falsa con un código vigente para la cuenta 5. */
function conCodigo(codigo: string, intentos = 0) {
  query.mockImplementation(async (sql: string) => {
    if (/FROM RecuperacionesClave r/.test(sql)) return [[{ id: 1, id_usuario: 5, codigo_hash: hashCodigo(5, codigo), intentos }]];
    return [{ affectedRows: 1 }];
  });
}

describe("POST /auth/forgot-password", () => {
  it("responde lo mismo exista o no la cuenta y guarda solo el hash", async () => {
    query.mockImplementation(async (sql: string, p: any[]) => {
      if (/FROM Usuarios WHERE email/.test(sql)) return [p[0] === "a@a.com" ? [{ id_usuario: 5 }] : []];
      if (/SELECT id FROM RecuperacionesClave/.test(sql)) return [[]];
      return [{}];
    });
    const existe = await request(app).post("/auth/forgot-password").send({ email: "A@a.com" });
    const noExiste = await request(app).post("/auth/forgot-password").send({ email: "nadie@a.com" });
    expect(existe.status).toBe(200);
    expect(existe.body.message).toBe(noExiste.body.message);
    expect(noExiste.body.codigo_dev).toBeUndefined();
    // Fuera de producción el código viaja para poder probar; lo guardado es el hash.
    const codigo = existe.body.codigo_dev;
    expect(codigo).toMatch(/^\d{6}$/);
    const insert = query.mock.calls.find((c) => /INSERT INTO RecuperacionesClave/.test(c[0]))!;
    expect(insert[1]).toEqual([5, hashCodigo(5, codigo), 15]);
    expect(JSON.stringify(insert[1])).not.toContain(`"${codigo}"`);
  });

  it("no crea otro código si se pidió uno hace menos de un minuto", async () => {
    query.mockImplementation(async (sql: string) => {
      if (/FROM Usuarios WHERE email/.test(sql)) return [[{ id_usuario: 5 }]];
      if (/SELECT id FROM RecuperacionesClave/.test(sql)) return [[{ id: 9 }]];
      return [{}];
    });
    const res = await request(app).post("/auth/forgot-password").send({ email: "a@a.com" });
    expect(res.status).toBe(200);
    expect(query.mock.calls.some((c) => /INSERT INTO RecuperacionesClave/.test(c[0]))).toBe(false);
  });

  it("en producción no devuelve el código", async () => {
    const antes = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    process.env.JWT_SECRET = process.env.JWT_SECRET || "secreto-de-prueba";
    query.mockImplementation(async (sql: string) => {
      if (/FROM Usuarios WHERE email/.test(sql)) return [[{ id_usuario: 5 }]];
      if (/SELECT id FROM RecuperacionesClave/.test(sql)) return [[]];
      return [{}];
    });
    const res = await request(app).post("/auth/forgot-password").send({ email: "a@a.com" });
    process.env.NODE_ENV = antes;
    expect(res.status).toBe(200);
    expect(res.body.codigo_dev).toBeUndefined();
  });

  it("rechaza un correo inválido y frena los pedidos repetidos", async () => {
    expect((await request(app).post("/auth/forgot-password").send({ email: "no-es-correo" })).status).toBe(400);
    query.mockResolvedValue([[]]);
    let ultimo = 0;
    for (let i = 0; i < 11; i++) ultimo = (await request(app).post("/auth/forgot-password").send({ email: "x@a.com" })).status;
    expect(ultimo).toBe(429);
  });
});

describe("verificar y restablecer", () => {
  it("acepta el código correcto", async () => {
    conCodigo("123456");
    const res = await request(app).post("/auth/verify-code").send({ email: "a@a.com", codigo: "123456" });
    expect(res.status).toBe(200);
  });

  it("cuenta los fallos y anula el código al llegar al máximo", async () => {
    conCodigo("123456", 0);
    const res = await request(app).post("/auth/verify-code").send({ email: "a@a.com", codigo: "000000" });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Te quedan 4 intentos/);
    conCodigo("123456", MAX_INTENTOS - 1);
    const ultimo = await request(app).post("/auth/verify-code").send({ email: "a@a.com", codigo: "000000" });
    expect(ultimo.status).toBe(429);
    expect(query.mock.calls.some((c) => /usado = NOW\(\) WHERE id = \?/.test(c[0]))).toBe(true);
    conCodigo("123456", MAX_INTENTOS);
    const despues = await request(app).post("/auth/verify-code").send({ email: "a@a.com", codigo: "123456" });
    expect(despues.status).toBe(400);
  });

  it("sin código vigente (vencido o usado) no deja pasar", async () => {
    query.mockResolvedValue([[]]);
    const res = await request(app).post("/auth/reset-password").send({ email: "a@a.com", codigo: "123456", nueva: "NuevaClave9" });
    expect(res.status).toBe(400);
    expect(query.mock.calls.some((c) => /UPDATE Usuarios SET password/.test(c[0]))).toBe(false);
  });

  it("restablece con bcrypt, gasta el código y exige una contraseña válida", async () => {
    conCodigo("123456");
    const debil = await request(app).post("/auth/reset-password").send({ email: "a@a.com", codigo: "123456", nueva: "corta" });
    expect(debil.status).toBe(400);
    const res = await request(app).post("/auth/reset-password").send({ email: "a@a.com", codigo: "123456", nueva: "NuevaClave9" });
    expect(res.status).toBe(200);
    const upd = query.mock.calls.find((c) => /UPDATE Usuarios SET password/.test(c[0]))!;
    expect(upd[1][0]).toMatch(/^\$2[aby]\$/);
    expect(upd[1][1]).toBe(5);
    expect(query.mock.calls.some((c) => /SET usado = NOW\(\) WHERE id_usuario/.test(c[0]))).toBe(true);
  });
});

describe("freno de intentos del login", () => {
  it("tras 5 fallos responde 429 aunque la contraseña sea la correcta", async () => {
    const hash = await hashPassword("ClaveBuena1");
    query.mockResolvedValue([[{ id_usuario: 5, nombre: "Ana", email: "f@a.com", password: hash, saldo: "0" }]]);
    for (let i = 0; i < 5; i++) {
      expect((await request(app).post("/auth/login").send({ email: "f@a.com", password: "mala" })).status).toBe(401);
    }
    const bloqueado = await request(app).post("/auth/login").send({ email: "F@a.com", password: "ClaveBuena1" });
    expect(bloqueado.status).toBe(429);
    expect(bloqueado.headers["retry-after"]).toBeDefined();
  });

  it("un ingreso correcto limpia los fallos del correo", async () => {
    const hash = await hashPassword("ClaveBuena1");
    query.mockResolvedValue([[{ id_usuario: 5, nombre: "Ana", email: "g@a.com", password: hash, saldo: "0" }]]);
    for (let i = 0; i < 4; i++) await request(app).post("/auth/login").send({ email: "g@a.com", password: "mala" });
    expect((await request(app).post("/auth/login").send({ email: "g@a.com", password: "ClaveBuena1" })).status).toBe(200);
    expect((await request(app).post("/auth/login").send({ email: "g@a.com", password: "mala" })).status).toBe(401);
  });

  it("crearFreno libera la clave al pasar la ventana", () => {
    let t = 0;
    const f = crearFreno(2, 1000, () => t);
    f.fallo("x");
    f.fallo("x");
    expect(f.espera("x")).toBe(1);
    t = 1001;
    expect(f.espera("x")).toBe(0);
  });
});
