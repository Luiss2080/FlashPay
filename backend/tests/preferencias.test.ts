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
import { normalizar, validarCambios } from "../src/utils/preferencias";

const auth = () => `Bearer ${signToken(7)}`;

beforeEach(() => {
  query.mockReset();
  connQuery.mockReset();
});

describe("preferencias", () => {
  it("normaliza la fila de MySQL y completa lo que falta con los valores por defecto", () => {
    const p = normalizar({ avisos_promos: 0, ocultar_saldo: 1, limite_envio_diario: "800.00" });
    expect(p.avisos_promos).toBe(false);
    expect(p.ocultar_saldo).toBe(true);
    expect(p.limite_envio_diario).toBe(800);
    expect(p.avisos_movimientos).toBe(true);
    expect(normalizar(undefined).limite_servicios_diario).toBe(1000);
  });

  it("valida tipos y rangos", () => {
    expect(validarCambios({ ocultar_saldo: "si" })).toHaveProperty("error");
    expect(validarCambios({ limite_envio_diario: 10 })).toHaveProperty("error");
    expect(validarCambios({ limite_envio_diario: 9000 })).toHaveProperty("error");
    expect(validarCambios({})).toHaveProperty("error");
    expect(validarCambios({ avisos_promos: false, limite_envio_diario: "120.5" })).toEqual({
      cambios: { avisos_promos: false, limite_envio_diario: 120.5 },
    });
  });

  it("GET /api/user/preferences devuelve los valores por defecto si no hay fila", async () => {
    query.mockResolvedValueOnce([[]]);
    const res = await request(app).get("/api/user/preferences").set("Authorization", auth());
    expect(res.status).toBe(200);
    expect(res.body.preferencias.avisos_movimientos).toBe(true);
    expect(query.mock.calls[0][1]).toEqual([7]);
  });

  it("PUT guarda solo los campos enviados del usuario del token", async () => {
    query.mockResolvedValueOnce([{}]).mockResolvedValueOnce([[{ ocultar_saldo: 1 }]]);
    const res = await request(app)
      .put("/api/user/preferences")
      .set("Authorization", auth())
      .send({ ocultar_saldo: true, id_usuario: 1 });
    expect(res.status).toBe(200);
    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/INSERT INTO PreferenciasUsuario \(id_usuario, ocultar_saldo\)/);
    expect(sql).toMatch(/ON DUPLICATE KEY UPDATE/);
    expect(params).toEqual([7, true]);
    expect(res.body.preferencias.ocultar_saldo).toBe(true);
  });

  it("PUT rechaza datos inválidos sin tocar la base", async () => {
    const res = await request(app).put("/api/user/preferences").set("Authorization", auth()).send({ limite_envio_diario: 1 });
    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  it("pausar los pagos deja un aviso de seguridad", async () => {
    query.mockResolvedValue([[]]);
    const res = await request(app).put("/api/user/preferences").set("Authorization", auth()).send({ pagos_pausados: true });
    expect(res.status).toBe(200);
    expect(query.mock.calls.some(([sql, p]) => /INSERT INTO Notificaciones/.test(sql) && p[1] === "Pagos pausados")).toBe(true);
  });

  it("los límites se guardan de verdad", async () => {
    query.mockResolvedValueOnce([{}]);
    const res = await request(app)
      .post("/api/user/limits")
      .set("Authorization", auth())
      .send({ daily_transfer: 300, daily_service: 700 });
    expect(res.status).toBe(200);
    expect(query.mock.calls[0][1]).toEqual([7, 300, 700]);
  });
});

describe("las operaciones respetan las preferencias", () => {
  const conPreferencias = (fila: any, gastadoHoy = 0) =>
    connQuery.mockImplementation(async (sql: string) => {
      if (/FROM PreferenciasUsuario/.test(sql)) return [[fila]];
      if (/SUM\(monto\)/.test(sql)) return [[{ total: gastadoHoy }]];
      if (/FROM Usuarios WHERE id_usuario (= \?|IN \(\?, \?\)).*FOR UPDATE/.test(sql)) return [[{ id_usuario: 7, saldo: "900.00" }]];
      if (/WHERE telefono/.test(sql)) return [[{ id_usuario: 8, nombre: "Beto" }]];
      if (/SELECT saldo FROM Usuarios/.test(sql)) return [[{ saldo: "900.00" }]];
      return [{}];
    });

  it("con los pagos pausados no se mueve dinero", async () => {
    conPreferencias({ pagos_pausados: 1 });
    const res = await request(app).post("/api/transfer").set("Authorization", auth()).send({ telefono: "987654321", monto: 20 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/pausados/);
    expect(connQuery.mock.calls.some((c) => /saldo = saldo/.test(c[0]))).toBe(false);
  });

  it("no deja pasar el límite diario de envíos", async () => {
    conPreferencias({ limite_envio_diario: "100.00" }, 90);
    const res = await request(app).post("/api/transfer").set("Authorization", auth()).send({ telefono: "987654321", monto: 20 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/te quedan S\/ 10\.00/);
  });

  it("el límite de servicios aplica a las recargas", async () => {
    conPreferencias({ limite_servicios_diario: "50.00" }, 45);
    const res = await request(app)
      .post("/api/topup")
      .set("Authorization", auth())
      .send({ telefono: "999888777", operador: "Conecta", monto: 10 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/límite diario/);
  });

  it("al recibir una transferencia, el receptor recibe un aviso", async () => {
    conPreferencias({});
    const res = await request(app).post("/api/transfer").set("Authorization", auth()).send({ telefono: "987654321", monto: 20 });
    expect(res.status).toBe(200);
    const aviso = connQuery.mock.calls.find((c) => /INSERT INTO Notificaciones/.test(c[0]))!;
    expect(aviso[1][0]).toBe(8);
    expect(aviso[1][3]).toBe("transaccion");
  });

  it("sin avisos de movimientos no se crea la notificación", async () => {
    conPreferencias({ avisos_movimientos: 0 });
    const res = await request(app).post("/api/transfer").set("Authorization", auth()).send({ telefono: "987654321", monto: 20 });
    expect(res.status).toBe(200);
    expect(connQuery.mock.calls.some((c) => /INSERT INTO Notificaciones/.test(c[0]))).toBe(false);
  });
});
