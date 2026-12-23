/**
 * Confirma una recarga pendiente (la usa la persona de operaciones cuando ve el pago
 * en efectivo o revisa el voucher). Uso:
 *   npm run acreditar -- 12345678          (por código de pago)
 *   npm run acreditar -- id 15             (por número de recarga, p. ej. un voucher)
 *   npm run acreditar -- id 15 rechazar    (voucher inválido)
 */
import dotenv from "dotenv";
dotenv.config();
import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { notificar } from "../utils/preferencias";

async function main() {
  const [a, b, c] = process.argv.slice(2);
  const porId = a === "id";
  const valor = porId ? b : a;
  const rechazar = (porId ? c : b) === "rechazar";
  if (!valor) throw new Error("Indica el código de 8 dígitos o «id <número>»");

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [filas] = await conn.query<RowDataPacket[]>(
      `SELECT * FROM RecargasPendientes WHERE ${porId ? "id_recarga" : "codigo"} = ? FOR UPDATE`,
      [valor],
    );
    const r = filas[0];
    if (!r) throw new Error("No hay ninguna recarga con ese dato");
    if (r.estado !== "pendiente") throw new Error(`La recarga ya está ${r.estado}`);
    if (new Date(r.vence) <= new Date()) throw new Error("La recarga venció");

    if (rechazar) {
      await conn.query("UPDATE RecargasPendientes SET estado = 'rechazada', foto = NULL WHERE id_recarga = ?", [r.id_recarga]);
      await notificar(conn, r.id_usuario, "transaccion", "Recarga rechazada", `No pudimos validar tu voucher de S/ ${Number(r.monto).toFixed(2)}.`);
    } else {
      await conn.query("SELECT saldo FROM Usuarios WHERE id_usuario = ? FOR UPDATE", [r.id_usuario]);
      await conn.query("UPDATE Usuarios SET saldo = saldo + ? WHERE id_usuario = ?", [r.monto, r.id_usuario]);
      await conn.query(
        "INSERT INTO Transacciones (id_emisor, id_receptor, monto, tipo, descripcion) VALUES (?, ?, ?, 'ingreso', ?)",
        [r.id_usuario, r.id_usuario, r.monto, r.metodo === "codigo" ? `Ingreso vía código ${r.codigo}` : "Ingreso vía voucher"],
      );
      await conn.query("UPDATE RecargasPendientes SET estado = 'acreditada', foto = NULL WHERE id_recarga = ?", [r.id_recarga]);
      await notificar(conn, r.id_usuario, "transaccion", "Recarga acreditada", `Ya tienes S/ ${Number(r.monto).toFixed(2)} más en tu saldo.`);
    }
    await conn.commit();
    console.log(rechazar ? "Recarga rechazada" : `Recarga acreditada: S/ ${Number(r.monto).toFixed(2)}`);
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
