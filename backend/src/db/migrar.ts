import dotenv from "dotenv";
dotenv.config();

import { migrarBase } from "./migraciones";

migrarBase()
  .then((hechas) => {
    console.log(hechas.length ? `Migraciones aplicadas: ${hechas.join(", ")}` : "La base ya está al día");
    process.exit(0);
  })
  .catch((e) => {
    console.error("No se pudieron aplicar las migraciones:", e.message);
    process.exit(1);
  });
