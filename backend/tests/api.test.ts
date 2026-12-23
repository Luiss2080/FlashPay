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
import { hashPassword, signToken } from "../src/utils/auth";

beforeEach(() => {
  query.mockReset();
  connQuery.mockReset();
});

const userRow = (password: string, id = 5) => ({
  id_usuario: id,
  nombre: "Ana",
  email: "a@a.com",
  password,
  saldo: "10.00",
});

describe("POST /auth/login", () => {
  it("logs in with a bcrypt hash and returns a JWT accepted by /api (no password field)", async () => {
    const hash = await hashPassword("clave-segura");
    query.mockResolvedValueOnce([[userRow(hash)]]);
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "a@a.com", password: "clave-segura" });
    expect(res.status).toBe(200);
    expect(res.body.user.password).toBeUndefined();

    query.mockResolvedValue([[]]);
    const check = await request(app)
      .get("/api/notifications")
      .set("Authorization", `Bearer ${res.body.token}`);
    expect(check.status).toBe(200);
  });

  it("rejects a wrong password and the old fixed demo password", async () => {
    const hash = await hashPassword("clave-segura");
    query.mockResolvedValue([[userRow(hash)]]);
    for (const password of ["mala", "123456"]) {
      const res = await request(app)
        .post("/auth/login")
        .send({ email: "a@a.com", password });
      expect(res.status).toBe(401);
      expect(res.body.token).toBeUndefined();
    }
  });

  it("does not reveal whether the account exists", async () => {
    query.mockResolvedValueOnce([[]]);
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "x@x.com", password: "p" });
    expect(res.status).toBe(401);
  });

  it("upgrades a legacy plaintext password to bcrypt on successful login", async () => {
    query.mockResolvedValueOnce([[userRow("plano1", 3)]]);
    query.mockResolvedValueOnce([{}]);
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "a@a.com", password: "plano1" });
    expect(res.status).toBe(200);
    const update = query.mock.calls[1];
    expect(update[0]).toMatch(/UPDATE Usuarios SET password/);
    expect(update[1][0]).toMatch(/^\$2[aby]\$/);
    expect(update[1][1]).toBe(3);
  });
});

describe("/api requires a valid token", () => {
  it("returns 401 without token and with the old Math.random-style token", async () => {
    expect((await request(app).get("/api/home-data?id_usuario=1")).status).toBe(
      401,
    );
    const res = await request(app)
      .post("/api/transfer")
      .set("Authorization", "Bearer k3j2h1g4f5")
      .send({ id_emisor: 1, telefono: "1", monto: 5 });
    expect(res.status).toBe(401);
    expect(connQuery).not.toHaveBeenCalled();
  });

  it("uses the user id from the token, not from the request", async () => {
    query.mockResolvedValue([[]]);
    await request(app)
      .get("/api/contacts?user_id=999")
      .set("Authorization", `Bearer ${signToken(7)}`);
    expect(query.mock.calls[0][1]).toEqual([7]);
  });

  it("transfer debits the token's user even if the body names someone else", async () => {
    connQuery.mockImplementation(async (sql: string) => {
      if (/FROM Usuarios WHERE id_usuario/.test(sql))
        return [[{ id_usuario: 7, saldo: "100.00" }]];
      if (/WHERE telefono/.test(sql)) return [[{ id_usuario: 8 }]];
      return [{}];
    });
    const res = await request(app)
      .post("/api/transfer")
      .set("Authorization", `Bearer ${signToken(7)}`)
      .send({ id_emisor: 1, telefono: "987654321", monto: 20 });
    expect(res.status).toBe(200);
    const debit = connQuery.mock.calls.find((c) =>
      /saldo = saldo - \?/.test(c[0]),
    )!;
    expect(debit[1]).toEqual([20, 7]);
  });

  it("transfer returns the new operation id and the receiver's name", async () => {
    connQuery.mockImplementation(async (sql: string) => {
      if (/FROM Usuarios WHERE id_usuario/.test(sql))
        return [[{ id_usuario: 7, saldo: "100.00" }]];
      if (/WHERE telefono/.test(sql)) return [[{ id_usuario: 8, nombre: "Beto" }]];
      if (/INSERT INTO Transacciones/.test(sql)) return [{ insertId: 321 }];
      return [{}];
    });
    const res = await request(app)
      .post("/api/transfer")
      .set("Authorization", `Bearer ${signToken(7)}`)
      .send({ telefono: "987654321", monto: 20 });
    expect(res.status).toBe(200);
    expect(res.body.id_transaccion).toBe(321);
    expect(res.body.destinatario).toBe("Beto");
    const insert = connQuery.mock.calls.find((c) => /INSERT INTO Transacciones/.test(c[0]))!;
    expect(insert[0]).not.toMatch(/Yape/i);
  });

  it.each([
    ["/api/topup", { telefono: "999888777", operador: "Conecta", monto: 10 }],
    ["/api/services", { id_servicio: 1, codigo_cliente: "A1234", monto: 10 }],
    ["/api/deposit", { metodo: "tarjeta", monto: 10 }],
  ])("%s returns the new operation id", async (ruta, cuerpo) => {
    connQuery.mockImplementation(async (sql: string) => {
      if (/SELECT saldo FROM Usuarios/.test(sql)) return [[{ saldo: "100.00" }]];
      if (/FROM Servicios/.test(sql)) return [[{ id_servicio: 1, nombre: "Luz Andina" }]];
      if (/INSERT INTO Transacciones/.test(sql)) return [{ insertId: 77 }];
      return [{}];
    });
    const res = await request(app)
      .post(ruta)
      .set("Authorization", `Bearer ${signToken(7)}`)
      .send(cuerpo);
    expect(res.status).toBe(200);
    expect(res.body.id_transaccion).toBe(77);
  });

  it("transfer to your own number is rejected without moving money", async () => {
    connQuery.mockImplementation(async (sql: string) => {
      if (/FROM Usuarios WHERE id_usuario/.test(sql))
        return [[{ id_usuario: 7, saldo: "100.00" }]];
      if (/WHERE telefono/.test(sql)) return [[{ id_usuario: 7, nombre: "Ana" }]];
      return [{}];
    });
    const res = await request(app)
      .post("/api/transfer")
      .set("Authorization", `Bearer ${signToken(7)}`)
      .send({ telefono: "987654321", monto: 20 });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/ti mismo/);
    expect(connQuery.mock.calls.some((c) => /saldo = saldo/.test(c[0]))).toBe(false);
  });

  it("rejects negative, zero and non-numeric amounts", async () => {
    for (const monto of [-50, "abc", 0]) {
      const res = await request(app)
        .post("/api/transfer")
        .set("Authorization", `Bearer ${signToken(7)}`)
        .send({ telefono: "987654321", monto });
      expect(res.status).toBe(400);
    }
    expect(connQuery).not.toHaveBeenCalled();
  });
});

describe("POST /api/user/password", () => {
  const auth = () => ({ Authorization: `Bearer ${signToken(5)}` });

  it("requires a token", async () => {
    const res = await request(app)
      .post("/api/user/password")
      .send({ current_password: "vieja-123", new_password: "nueva-1234" });
    expect(res.status).toBe(401);
    expect(query).not.toHaveBeenCalled();
  });

  it("changes the password when the current one is right and stores a bcrypt hash", async () => {
    query.mockResolvedValueOnce([[{ password: await hashPassword("vieja-123") }]]);
    query.mockResolvedValueOnce([{}]);
    const res = await request(app)
      .post("/api/user/password")
      .set(auth())
      .send({ current_password: "vieja-123", new_password: "nueva-1234" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    const [sql, params] = query.mock.calls[1];
    expect(sql).toMatch(/UPDATE Usuarios SET password/);
    expect(params[0]).toMatch(/^\$2[aby]\$/);
    expect(params[0]).not.toContain("nueva-1234");
    expect(params[1]).toBe(5);
  });

  it("rejects a wrong current password without updating", async () => {
    query.mockResolvedValueOnce([[{ password: await hashPassword("vieja-123") }]]);
    const res = await request(app)
      .post("/api/user/password")
      .set(auth())
      .send({ current_password: "otra-999", new_password: "nueva-1234" });
    expect(res.status).toBe(401);
    expect(query).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["corta1", "al menos 8"],
    ["solo-letras", "un número"],
    ["12345678", "una letra"],
  ])("rejects a weak new password (%s)", async (nueva, motivo) => {
    const res = await request(app)
      .post("/api/user/password")
      .set(auth())
      .send({ current_password: "vieja-123", new_password: nueva });
    expect(res.status).toBe(400);
    expect(res.body.message).toContain(motivo);
    expect(query).not.toHaveBeenCalled();
  });

  it("rejects a new password equal to the current one", async () => {
    const res = await request(app)
      .post("/api/user/password")
      .set(auth())
      .send({ current_password: "misma-123", new_password: "misma-123" });
    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });
});

describe("/api/contacts", () => {
  const auth = () => `Bearer ${signToken(7)}`;

  it("saving a contact without alias keeps the alias it already had", async () => {
    query.mockImplementation(async (sql: string) => {
      if (/SELECT id_usuario, nombre FROM Usuarios/.test(sql)) return [[{ id_usuario: 9, nombre: "Beto" }]];
      return [{}];
    });
    const res = await request(app).post("/api/contacts").set("Authorization", auth()).send({ contact_phone: "987654321" });
    expect(res.status).toBe(200);
    const insert = query.mock.calls.find(([sql]) => /INSERT INTO Contactos/.test(sql));
    expect(insert?.[0]).toMatch(/UPDATE alias = alias/);
    expect(insert?.[1]).toEqual([7, 9, "Beto"]);
  });

  it("deletes only a contact of the logged-in user", async () => {
    query.mockResolvedValueOnce([{ affectedRows: 1 }]);
    const ok = await request(app).delete("/api/contacts/3").set("Authorization", auth());
    expect(ok.status).toBe(200);
    expect(query.mock.calls[0][1]).toEqual([3, 7]);

    query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    const ajeno = await request(app).delete("/api/contacts/4").set("Authorization", auth());
    expect(ajeno.status).toBe(404);
  });
});

describe("POST /api/user/update", () => {
  it("answers 409 with a clear message when the email or phone is taken", async () => {
    query.mockRejectedValueOnce(Object.assign(new Error("dup"), { code: "ER_DUP_ENTRY" }));
    const res = await request(app)
      .post("/api/user/update")
      .set("Authorization", `Bearer ${signToken(7)}`)
      .send({ nombre: "Ana", email: "b@b.com", telefono: "987654321" });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/ya está en uso/);
  });
});

describe("POST /api/support", () => {
  const auth = () => `Bearer ${signToken(7)}`;

  it("saves the ticket for the logged-in user and returns its id", async () => {
    query.mockResolvedValueOnce([{ insertId: 12 }]);
    const res = await request(app)
      .post("/api/support")
      .set("Authorization", auth())
      .send({ asunto: "Transferencia", mensaje: "No me llegó el dinero enviado", id_transaccion: 40 });
    expect(res.status).toBe(200);
    expect(res.body.id_ticket).toBe(12);
    expect(query.mock.calls[0][1]).toEqual([7, "Transferencia", "No me llegó el dinero enviado", 40, "consulta"]);
  });

  it("rejects a subject or message that is too short", async () => {
    const res = await request(app).post("/api/support").set("Authorization", auth()).send({ asunto: "Hola", mensaje: "corto" });
    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });
});

describe("POST /auth/forgot-password", () => {
  it("gives the same answer whether or not the email exists", async () => {
    query.mockResolvedValueOnce([[{ id_usuario: 5 }]]).mockResolvedValueOnce([{}]);
    const existe = await request(app).post("/auth/forgot-password").send({ email: "A@a.com" });
    query.mockResolvedValueOnce([[]]);
    const noExiste = await request(app).post("/auth/forgot-password").send({ email: "nadie@a.com" });
    expect(existe.status).toBe(200);
    expect(noExiste.status).toBe(200);
    expect(existe.body.message).toBe(noExiste.body.message);
    expect(query.mock.calls[0][1]).toEqual(["a@a.com"]);
    expect(query.mock.calls[1][0]).toMatch(/INSERT INTO SolicitudesClave/);
    expect(query).toHaveBeenCalledTimes(3);
  });

  it("rejects an invalid email", async () => {
    const res = await request(app).post("/auth/forgot-password").send({ email: "no-es-correo" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/metas/add", () => {
  const token = () => signToken(5);

  it("descuenta el abono del saldo y lo suma a la meta", async () => {
    connQuery
      .mockResolvedValueOnce([[{ id_meta: 3 }]])
      .mockResolvedValueOnce([{ affectedRows: 1 }])
      .mockResolvedValueOnce([{ affectedRows: 1 }]);
    const res = await request(app)
      .post("/api/metas/add")
      .set("Authorization", `Bearer ${token()}`)
      .send({ meta_id: 3, amount: 10 });
    expect(res.status).toBe(200);
    expect(connQuery.mock.calls[1][0]).toMatch(/UPDATE Usuarios SET saldo = saldo - \?/);
    expect(connQuery.mock.calls[1][1]).toEqual([10, 5, 10]);
    expect(connQuery.mock.calls[2][0]).toMatch(/UPDATE Metas/);
  });

  it("rechaza el abono si el saldo no alcanza y no toca la meta", async () => {
    connQuery
      .mockResolvedValueOnce([[{ id_meta: 3 }]])
      .mockResolvedValueOnce([{ affectedRows: 0 }]);
    const res = await request(app)
      .post("/api/metas/add")
      .set("Authorization", `Bearer ${token()}`)
      .send({ meta_id: 3, amount: 9999 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Saldo insuficiente");
    expect(connQuery).toHaveBeenCalledTimes(2);
  });

  it("no abona a una meta de otro usuario", async () => {
    connQuery.mockResolvedValueOnce([[]]);
    const res = await request(app)
      .post("/api/metas/add")
      .set("Authorization", `Bearer ${token()}`)
      .send({ meta_id: 99, amount: 5 });
    expect(res.status).toBe(404);
    expect(connQuery).toHaveBeenCalledTimes(1);
  });
});

describe("POST /auth/register", () => {
  const datos = { nombre: "Rosa Díaz", telefono: "912 345 678", email: "Rosa@Correo.com", password: "clave1234" };

  it("crea la cuenta con la clave cifrada y devuelve un token", async () => {
    query
      .mockResolvedValueOnce([[]]) // no hay cuenta con ese correo ni celular
      .mockResolvedValueOnce([{ insertId: 9 }]) // INSERT Usuarios
      .mockResolvedValueOnce([{}]); // notificación de bienvenida
    const res = await request(app).post("/auth/register").send(datos);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({ id_usuario: 9, email: "rosa@correo.com", telefono: "912345678" });
    const [, params] = query.mock.calls[1];
    expect(params[3]).not.toBe("clave1234");
    expect(String(params[3]).startsWith("$2")).toBe(true);
  });

  it("rechaza datos inválidos sin tocar la base", async () => {
    for (const malo of [
      { ...datos, nombre: "A" },
      { ...datos, telefono: "81234567" },
      { ...datos, email: "sin-arroba" },
      { ...datos, password: "solotexto" },
      { ...datos, password: "1234567" },
    ]) {
      const res = await request(app).post("/auth/register").send(malo);
      expect(res.status).toBe(400);
    }
    expect(query).not.toHaveBeenCalled();
  });

  it("responde 409 si el correo ya existe", async () => {
    query.mockResolvedValueOnce([[{ email: "rosa@correo.com", telefono: "900000000" }]]);
    const res = await request(app).post("/auth/register").send(datos);
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/correo/);
  });
});

describe("POST /api/topup", () => {
  it("rechaza un celular inválido o un operador fuera de la lista", async () => {
    const token = signToken(5);
    for (const body of [
      { telefono: "98765", operador: "Conecta", monto: 10 },
      { telefono: "987654321", operador: "Otro", monto: 10 },
    ]) {
      const res = await request(app).post("/api/topup").set("Authorization", `Bearer ${token}`).send(body);
      expect(res.status).toBe(400);
    }
    expect(connQuery).not.toHaveBeenCalled();
  });
});

describe("Metas: retirar y eliminar", () => {
  const token = signToken(5);

  it("retira a saldo solo lo que hay ahorrado", async () => {
    connQuery.mockResolvedValueOnce([[{ monto_actual: "50.00" }]]).mockResolvedValue([{ affectedRows: 1 }]);
    const ok = await request(app).post("/api/metas/withdraw").set("Authorization", `Bearer ${token}`).send({ meta_id: 3, amount: 20 });
    expect(ok.status).toBe(200);
    expect(connQuery.mock.calls[2][0]).toMatch(/saldo = saldo \+/);

    connQuery.mockReset();
    connQuery.mockResolvedValueOnce([[{ monto_actual: "10.00" }]]);
    const mucho = await request(app).post("/api/metas/withdraw").set("Authorization", `Bearer ${token}`).send({ meta_id: 3, amount: 20 });
    expect(mucho.status).toBe(400);
  });

  it("al eliminar devuelve lo ahorrado y no toca metas ajenas", async () => {
    connQuery.mockResolvedValueOnce([[{ monto_actual: "35.50" }]]).mockResolvedValue([{ affectedRows: 1 }]);
    const res = await request(app).delete("/api/metas/3").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.devuelto).toBe(35.5);

    connQuery.mockReset();
    connQuery.mockResolvedValueOnce([[]]);
    const ajena = await request(app).delete("/api/metas/99").set("Authorization", `Bearer ${token}`);
    expect(ajena.status).toBe(404);
  });
});
