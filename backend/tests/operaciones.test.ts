import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

const query = vi.fn();
const connQuery = vi.fn();
vi.mock("../src/config/db", () => ({
  pool: {
    query: (...a: any[]) => query(...a),
    getConnection: async () => ({
      beginTransaction: async () => {},
      commit: async () => {},
      rollback: async () => {},
      release: () => {},
      query: (...a: any[]) => connQuery(...a),
    }),
  },
  checkConnection: async () => {},
}));

import { app } from "../src/app";
import { signToken } from "../src/utils/auth";
import { MONTO_MAXIMO, parseAmount, parseCelular } from "../src/utils/amount";
import { DEPOSITO_DIARIO, DEPOSITO_MAXIMO, mensajeDeError } from "../src/controllers/operationsController";

const auth = (id = 7) => `Bearer ${signToken(id)}`;
const movioDinero = () => connQuery.mock.calls.some((c) => /saldo = saldo/.test(c[0]));

beforeEach(() => {
  query.mockReset();
  connQuery.mockReset();
});

describe("parseAmount y parseCelular", () => {
  it("acepta montos válidos y redondea a 2 decimales", () => {
    expect(parseAmount("10.555")).toBe(10.56);
    expect(parseAmount(MONTO_MAXIMO)).toBe(MONTO_MAXIMO);
  });
  it("rechaza montos sobre el máximo, infinitos o que redondean a 0", () => {
    for (const v of [MONTO_MAXIMO + 0.01, 1e12, Infinity, "1e400", 0.001, null, "", [5]]) expect(parseAmount(v)).toBeNull();
    expect(parseAmount(50, 20)).toBeNull();
  });
  it("normaliza el celular y exige 9 dígitos que empiezan con 9", () => {
    expect(parseCelular("987 654 321")).toBe("987654321");
    expect(parseCelular("887654321")).toBeNull();
    expect(parseCelular("98765432")).toBeNull();
    expect(parseCelular(undefined)).toBeNull();
  });
});

describe("transferencias", () => {
  it("bloquea las dos cuentas en orden de id antes de mover dinero (sin deadlock)", async () => {
    connQuery.mockImplementation(async (sql: string) => {
      if (/WHERE telefono/.test(sql)) return [[{ id_usuario: 3, nombre: "Beto" }]];
      if (/IN \(\?, \?\).*FOR UPDATE/.test(sql)) return [[{ id_usuario: 3, saldo: "0" }, { id_usuario: 7, nombre: "Ana", saldo: "50" }]];
      return [{}];
    });
    const res = await request(app).post("/api/transfer").set("Authorization", auth(7)).send({ telefono: "987654321", monto: 20 });
    expect(res.status).toBe(200);
    const bloqueo = connQuery.mock.calls.findIndex((c) => /FOR UPDATE/.test(c[0]));
    const debito = connQuery.mock.calls.findIndex((c) => /saldo = saldo - \?/.test(c[0]));
    expect(connQuery.mock.calls[bloqueo][1]).toEqual([3, 7]);
    expect(bloqueo).toBeLessThan(debito);
  });

  it("rechaza un celular inválido y montos sobre el máximo sin tocar la base", async () => {
    for (const cuerpo of [{ telefono: "12345", monto: 5 }, { telefono: "987654321", monto: MONTO_MAXIMO + 1 }]) {
      const res = await request(app).post("/api/transfer").set("Authorization", auth()).send(cuerpo);
      expect(res.status).toBe(400);
    }
    expect(connQuery).not.toHaveBeenCalled();
  });

  it("no deja pasar con saldo insuficiente", async () => {
    connQuery.mockImplementation(async (sql: string) => {
      if (/WHERE telefono/.test(sql)) return [[{ id_usuario: 8 }]];
      if (/FOR UPDATE/.test(sql)) return [[{ id_usuario: 7, saldo: "5.00" }, { id_usuario: 8, saldo: "0" }]];
      return [{}];
    });
    const res = await request(app).post("/api/transfer").set("Authorization", auth()).send({ telefono: "987654321", monto: 20 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/insuficiente/);
    expect(movioDinero()).toBe(false);
  });

  it("los errores de MySQL no llegan al cliente", () => {
    const err = Object.assign(new Error("Deadlock found when trying to get lock"), { code: "ER_LOCK_DEADLOCK" });
    const espia = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(mensajeDeError(err)).not.toMatch(/Deadlock/);
    espia.mockRestore();
    expect(mensajeDeError(new Error("Saldo insuficiente"))).toBe("Saldo insuficiente");
  });
});

describe("pago de servicios", () => {
  it("rechaza un servicio que no existe", async () => {
    connQuery.mockImplementation(async (sql: string) => (/FROM Servicios/.test(sql) ? [[]] : [{}]));
    const res = await request(app).post("/api/services").set("Authorization", auth()).send({ id_servicio: 999, codigo_cliente: "ABC123", monto: 10 });
    expect(res.status).toBe(400);
    expect(movioDinero()).toBe(false);
  });

  it("valida el código de cliente antes de abrir la transacción", async () => {
    for (const codigo_cliente of ["", "12", "a".repeat(31), "1234; DROP"]) {
      const res = await request(app).post("/api/services").set("Authorization", auth()).send({ id_servicio: 1, codigo_cliente, monto: 10 });
      expect(res.status).toBe(400);
    }
    expect(connQuery).not.toHaveBeenCalled();
  });

  it("guarda la descripción con el nombre de la empresa", async () => {
    connQuery.mockImplementation(async (sql: string) => {
      if (/FROM Servicios/.test(sql)) return [[{ id_servicio: 1, nombre: "Luz Andina" }]];
      if (/SELECT saldo/.test(sql)) return [[{ saldo: "100" }]];
      return [{}];
    });
    const res = await request(app).post("/api/services").set("Authorization", auth()).send({ id_servicio: 1, codigo_cliente: "SUM-1234", monto: 10 });
    expect(res.status).toBe(200);
    const insert = connQuery.mock.calls.find((c) => /INSERT INTO Transacciones/.test(c[0]))!;
    expect(insert[1][3]).toBe("Pago Luz Andina - SUM-1234");
  });
});

describe("agregar saldo con tarjeta", () => {
  const conHoy = (total: number) =>
    connQuery.mockImplementation(async (sql: string) => {
      if (/SELECT saldo/.test(sql)) return [[{ saldo: "10" }]];
      if (/SUM\(monto\)/.test(sql)) return [[{ total }]];
      return [{}];
    });

  it(`no acepta más de S/ ${DEPOSITO_MAXIMO} por vez ni otro método`, async () => {
    for (const cuerpo of [{ metodo: "tarjeta", monto: DEPOSITO_MAXIMO + 1 }, { metodo: "regalo", monto: 10 }, { monto: 10 }]) {
      const res = await request(app).post("/api/deposit").set("Authorization", auth()).send(cuerpo);
      expect(res.status).toBe(400);
    }
    expect(connQuery).not.toHaveBeenCalled();
  });

  it("respeta el tope diario contando lo agregado hoy", async () => {
    conHoy(DEPOSITO_DIARIO - 100);
    const res = await request(app).post("/api/deposit").set("Authorization", auth()).send({ metodo: "tarjeta", monto: 200 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/te quedan S\/ 100\.00/);
    expect(movioDinero()).toBe(false);
  });

  it("bloquea la fila del usuario antes de sumar", async () => {
    conHoy(0);
    const res = await request(app).post("/api/deposit").set("Authorization", auth()).send({ metodo: "tarjeta", monto: 200 });
    expect(res.status).toBe(200);
    const sqls = connQuery.mock.calls.map((c) => c[0] as string);
    expect(sqls.findIndex((s) => /FOR UPDATE/.test(s))).toBeLessThan(sqls.findIndex((s) => /saldo = saldo \+/.test(s)));
  });
});

describe("metas y perfil validados en el servidor", () => {
  it("rechaza nombres de meta vacíos o largos y objetivos fuera de rango", async () => {
    for (const cuerpo of [{ title: " ", target_amount: 10 }, { title: "x".repeat(61), target_amount: 10 }, { title: "Viaje", target_amount: 1e9 }]) {
      expect((await request(app).post("/api/metas").set("Authorization", auth()).send(cuerpo)).status).toBe(400);
    }
    expect(query).not.toHaveBeenCalled();
  });

  it("un ícono desconocido se guarda como «wallet»", async () => {
    query.mockResolvedValueOnce([[{ n: 0 }]]).mockResolvedValueOnce([{}]);
    const res = await request(app).post("/api/metas").set("Authorization", auth()).send({ title: "Viaje", target_amount: 100, icon: "<script>" });
    expect(res.status).toBe(200);
    expect(query.mock.calls[1][1]).toEqual([7, "Viaje", 100, "wallet"]);
  });

  it("no deja abonar más de lo que le falta a la meta", async () => {
    connQuery.mockImplementation(async (sql: string) =>
      /FROM Metas/.test(sql) ? [[{ id_meta: 1, monto_actual: "80.00", monto_objetivo: "100.00" }]] : [{ affectedRows: 1 }],
    );
    const res = await request(app).post("/api/metas/add").set("Authorization", auth()).send({ meta_id: 1, amount: 30 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/faltan S\/ 20\.00/);
    expect(movioDinero()).toBe(false);
  });

  it("editar perfil exige nombre, correo y celular válidos", async () => {
    for (const cuerpo of [
      { nombre: "  ", email: "a@a.com", telefono: "987654321" },
      { nombre: "Ana Díaz", email: "malo", telefono: "987654321" },
      { nombre: "Ana Díaz", email: "a@a.com", telefono: "123" },
    ]) {
      expect((await request(app).post("/api/user/update").set("Authorization", auth()).send(cuerpo)).status).toBe(400);
    }
    expect(query).not.toHaveBeenCalled();
  });
});

describe("CORS", () => {
  it("acepta localhost en desarrollo y rechaza otros orígenes", async () => {
    const ok = await request(app).get("/").set("Origin", "http://localhost:8082");
    expect(ok.headers["access-control-allow-origin"]).toBe("http://localhost:8082");
    const malo = await request(app).get("/").set("Origin", "https://sitio-ajeno.example");
    expect(malo.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
