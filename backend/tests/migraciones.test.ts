import { describe, it, expect, vi } from "vitest";
import { aplicarMigraciones, listarMigraciones } from "../src/db/migraciones";

function conexionFalsa(opciones: { candado?: number; hechas?: string[]; fallaEn?: string } = {}) {
  const sentencias: string[] = [];
  const query = vi.fn(async (sql: string) => {
    sentencias.push(sql);
    if (sql.startsWith("SELECT GET_LOCK")) return [[{ ok: opciones.candado ?? 1 }]];
    if (sql.startsWith("SELECT nombre FROM MigracionesAplicadas"))
      return [(opciones.hechas ?? []).map((nombre) => ({ nombre }))];
    if (opciones.fallaEn && sql === opciones.fallaEn) throw new Error("falla SQL");
    return [[]];
  });
  return { conexion: { query, end: async () => {} }, sentencias };
}

describe("aplicarMigraciones", () => {
  it("aplica solo las pendientes, en orden, y suelta el candado", async () => {
    const { conexion, sentencias } = conexionFalsa({ hechas: ["001_a.sql"] });
    const hechas = await aplicarMigraciones(conexion, ["001_a.sql", "002_b.sql", "003_c.sql"], (a) => `-- ${a}`);
    expect(hechas).toEqual(["002_b.sql", "003_c.sql"]);
    expect(sentencias).not.toContain("-- 001_a.sql");
    expect(sentencias.indexOf("-- 002_b.sql")).toBeLessThan(sentencias.indexOf("-- 003_c.sql"));
    expect(sentencias[sentencias.length - 1]).toContain("RELEASE_LOCK");
  });

  it("no corre en paralelo: sin candado no aplica nada", async () => {
    const { conexion, sentencias } = conexionFalsa({ candado: 0 });
    await expect(aplicarMigraciones(conexion, ["001_a.sql"], (a) => a)).rejects.toThrow(/Otra instancia/);
    expect(sentencias).toHaveLength(1);
  });

  it("si una migración falla, suelta el candado y no la anota", async () => {
    const { conexion, sentencias } = conexionFalsa({ fallaEn: "-- 002_b.sql" });
    await expect(aplicarMigraciones(conexion, ["001_a.sql", "002_b.sql"], (a) => `-- ${a}`)).rejects.toThrow();
    expect(sentencias.filter((s) => s.startsWith("INSERT IGNORE"))).toHaveLength(1);
    expect(sentencias[sentencias.length - 1]).toContain("RELEASE_LOCK");
  });

  it("es idempotente: dos pasadas seguidas no repiten nada", async () => {
    const hechas: string[] = [];
    const { conexion } = conexionFalsa({ hechas });
    const primera = await aplicarMigraciones(conexion, ["001_a.sql"], (a) => a);
    hechas.push(...primera);
    const segunda = await aplicarMigraciones(conexionFalsa({ hechas }).conexion, ["001_a.sql"], (a) => a);
    expect(primera).toEqual(["001_a.sql"]);
    expect(segunda).toEqual([]);
  });

  it("lista los archivos reales de db/migrations en orden", () => {
    const archivos = listarMigraciones();
    expect(archivos[0]).toBe("001_initial_schema.sql");
    expect([...archivos].sort()).toEqual(archivos);
  });
});
