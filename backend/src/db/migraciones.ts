import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";

/** Lo mínimo que el aplicador necesita de una conexión (facilita las pruebas). */
export type ConexionMigraciones = {
  query: (sql: string, params?: unknown[]) => Promise<any>;
  end: () => Promise<void>;
};

export const CARPETA_MIGRACIONES = path.resolve(__dirname, "../../db/migrations");
const CANDADO = "flashpay_migraciones";

/** Archivos NNN_nombre.sql en orden. */
export function listarMigraciones(carpeta = CARPETA_MIGRACIONES): string[] {
  if (!fs.existsSync(carpeta)) return [];
  return fs
    .readdirSync(carpeta)
    .filter((f) => /^\d{3}_.+\.sql$/.test(f))
    .sort();
}

/**
 * Aplica las migraciones pendientes una sola vez y nunca en paralelo:
 * toma un candado de MySQL (GET_LOCK), anota cada archivo aplicado en
 * `MigracionesAplicadas` y salta los que ya están. Los SQL son idempotentes
 * (CREATE ... IF NOT EXISTS, columnas solo si faltan), así que una base
 * creada a mano antes de este aplicador tampoco se rompe.
 */
export async function aplicarMigraciones(
  conexion: ConexionMigraciones,
  archivos: string[] = listarMigraciones(),
  leer: (archivo: string) => string = (a) => fs.readFileSync(path.join(CARPETA_MIGRACIONES, a), "utf8"),
): Promise<string[]> {
  const [[candado]] = await conexion.query("SELECT GET_LOCK(?, 30) AS ok", [CANDADO]);
  if (!candado || Number(candado.ok) !== 1) {
    throw new Error("Otra instancia está aplicando migraciones; intenta de nuevo");
  }
  const aplicadas: string[] = [];
  try {
    await conexion.query(
      `CREATE TABLE IF NOT EXISTS MigracionesAplicadas (
         nombre VARCHAR(190) PRIMARY KEY,
         fecha DATETIME DEFAULT CURRENT_TIMESTAMP
       )`,
    );
    const [filas] = await conexion.query("SELECT nombre FROM MigracionesAplicadas");
    const hechas = new Set((filas as { nombre: string }[]).map((f) => f.nombre));
    for (const archivo of archivos) {
      if (hechas.has(archivo)) continue;
      await conexion.query(leer(archivo));
      await conexion.query("INSERT IGNORE INTO MigracionesAplicadas (nombre) VALUES (?)", [archivo]);
      aplicadas.push(archivo);
    }
  } finally {
    await conexion.query("SELECT RELEASE_LOCK(?)", [CANDADO]);
  }
  return aplicadas;
}

/** Abre una conexión propia (con varias sentencias por archivo) y aplica lo pendiente. */
export async function migrarBase(): Promise<string[]> {
  const conexion = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "FlashPay",
    multipleStatements: true,
  });
  try {
    return await aplicarMigraciones(conexion);
  } finally {
    await conexion.end();
  }
}
