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
import { resumir, ultimosMeses } from "../src/controllers/statsController";

const auth = () => `Bearer ${signToken(7)}`;

beforeEach(() => {
  query.mockReset();
  connQuery.mockReset();
});

describe("notificaciones", () => {
  it("la lista ya no las marca como leídas sola y cuenta las nuevas", async () => {
    query.mockResolvedValueOnce([[{ id_notificacion: 1, leido: 0 }, { id_notificacion: 2, leido: 1 }]]);
    const res = await request(app).get("/api/notifications").set("Authorization", auth());
    expect(res.body.sin_leer).toBe(1);
    expect(query).toHaveBeenCalledTimes(1);
  });

  it("marcar una, marcar todas y borrar solo tocan las del usuario del token", async () => {
    query.mockResolvedValue([{ affectedRows: 1 }]);
    await request(app).post("/api/notifications/9/read").set("Authorization", auth()).send({});
    expect(query.mock.calls[0][1]).toEqual([1, 9, 7]);
    await request(app).post("/api/notifications/9/read").set("Authorization", auth()).send({ leido: false });
    expect(query.mock.calls[1][1]).toEqual([0, 9, 7]);
    await request(app).post("/api/notifications/read-all").set("Authorization", auth());
    expect(query.mock.calls[2][1]).toEqual([7]);
    const borrar = await request(app).delete("/api/notifications/9").set("Authorization", auth());
    expect(borrar.status).toBe(200);
    expect(query.mock.calls[3][1]).toEqual([9, 7]);
  });

  it("una notificación ajena o inexistente da 404", async () => {
    query.mockResolvedValue([{ affectedRows: 0 }]);
    const res = await request(app).delete("/api/notifications/9").set("Authorization", auth());
    expect(res.status).toBe(404);
    const malo = await request(app).delete("/api/notifications/abc").set("Authorization", auth());
    expect(malo.status).toBe(400);
  });
});

describe("estadísticas", () => {
  it("arma los últimos meses en orden, cruzando el año", () => {
    expect(ultimosMeses(3, new Date(2026, 0, 15))).toEqual(["2025-11", "2025-12", "2026-01"]);
  });

  it("suma gastos por categoría y mes, con porcentajes", () => {
    const filas = [
      { mes: "2026-11", tipo: "servicio", gasto: "60.00", ingreso: "0" },
      { mes: "2026-12", tipo: "transferencia", gasto: "30.00", ingreso: "10.00" },
      { mes: "2026-12", tipo: "servicio", gasto: "10.00", ingreso: "0" },
      { mes: "2026-12", tipo: "ingreso", gasto: "0", ingreso: "100.00" },
      { mes: "2020-01", tipo: "servicio", gasto: "999", ingreso: "0" },
    ];
    const r = resumir(filas, ["2026-11", "2026-12"]);
    expect(r.meses).toEqual([
      { mes: "2026-11", gastos: 60, ingresos: 0 },
      { mes: "2026-12", gastos: 40, ingresos: 110 },
    ]);
    expect(r.categorias[0]).toMatchObject({ tipo: "servicio", nombre: "Servicios", total: 70, porcentaje: 70 });
    expect(r.total_gastos).toBe(100);
    const soloDic = resumir(filas, ["2026-11", "2026-12"], "2026-12");
    expect(soloDic.total_gastos).toBe(40);
    expect(soloDic.total_ingresos).toBe(110);
  });

  it("GET /api/stats consulta solo al usuario del token y acota los meses", async () => {
    query.mockResolvedValueOnce([[]]);
    const res = await request(app).get("/api/stats?meses=99").set("Authorization", auth());
    expect(res.status).toBe(200);
    expect(res.body.meses).toHaveLength(12);
    expect(query.mock.calls[0][1].slice(0, 6)).toEqual([7, 7, 7, 7, 7, 7]);
  });
});

describe("reclamos con seguimiento", () => {
  it("guarda la categoría y la valida", async () => {
    query.mockResolvedValue([{ insertId: 3 }]);
    await request(app).post("/api/support").set("Authorization", auth())
      .send({ asunto: "Cobro doble", mensaje: "Me cobraron dos veces el recibo", categoria: "reclamo" });
    expect(query.mock.calls[0][1][4]).toBe("reclamo");
    await request(app).post("/api/support").set("Authorization", auth())
      .send({ asunto: "Cobro doble", mensaje: "Me cobraron dos veces el recibo", categoria: "hackeo" });
    expect(query.mock.calls[1][1][4]).toBe("consulta");
  });

  it("lista, detalle y cierre solo de mis mensajes", async () => {
    query.mockResolvedValueOnce([[{ id_ticket: 3, estado: "abierto" }]]);
    const lista = await request(app).get("/api/support").set("Authorization", auth());
    expect(lista.body.tickets).toHaveLength(1);
    expect(query.mock.calls[0][1]).toEqual([7]);

    query.mockResolvedValueOnce([[]]);
    const ajeno = await request(app).get("/api/support/3").set("Authorization", auth());
    expect(ajeno.status).toBe(404);

    query.mockResolvedValueOnce([{ affectedRows: 1 }]);
    const cerrar = await request(app).post("/api/support/3/close").set("Authorization", auth());
    expect(cerrar.status).toBe(200);
    expect(query.mock.calls[2][1]).toEqual([3, 7]);
  });
});

describe("historial y frecuentes", () => {
  it("el historial completo acota el límite y usa el token", async () => {
    query.mockResolvedValueOnce([[]]);
    await request(app).get("/api/transactions?limite=99999").set("Authorization", auth());
    expect(query.mock.calls[0][1]).toEqual([7, 7, 7, 7, 500]);
  });

  it("los contactos frecuentes salen de mis envíos", async () => {
    query.mockResolvedValueOnce([[{ id_usuario: 2, nombre: "Juan", veces: 3 }]]);
    const res = await request(app).get("/api/contacts/frequent").set("Authorization", auth());
    expect(res.body.frequent[0].nombre).toBe("Juan");
    expect(query.mock.calls[0][1]).toEqual([7, 7]);
  });
});
