import dotenv from "dotenv";
dotenv.config();

import { app } from "./app";
import { checkConnection } from "./config/db";
import { assertAuthConfig } from "./utils/auth";
import { migrarBase } from "./db/migraciones";

assertAuthConfig();

const PORT = process.env.PORT || 3001;

async function arrancar() {
  await checkConnection();
  // Las migraciones pendientes se aplican una vez, con candado, antes de atender.
  try {
    const hechas = await migrarBase();
    if (hechas.length) console.log(`Migraciones aplicadas: ${hechas.join(", ")}`);
  } catch (e: any) {
    console.error("No se pudieron aplicar las migraciones:", e.message);
  }
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

arrancar();
