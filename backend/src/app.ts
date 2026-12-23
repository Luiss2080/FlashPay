import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import authRoutes from "./routes/authRoutes";
import apiRoutes from "./routes/apiRoutes";
import { requireAuth } from "./middleware/auth";

/**
 * Orígenes que pueden llamar a la API desde un navegador. En producción, solo los de
 * CORS_ORIGINS (separados por coma). En desarrollo también localhost y la red local
 * (Expo web en la computadora o en el teléfono). Las apps nativas no envían Origin.
 */
export function origenPermitido(origen: string | undefined, listo: (err: Error | null, ok?: boolean) => void) {
  if (!origen) return listo(null, true);
  const lista = (process.env.CORS_ORIGINS || "").split(",").map((o: string) => o.trim()).filter(Boolean);
  if (lista.includes(origen)) return listo(null, true);
  const local = /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+)(:\d+)?$/.test(origen);
  listo(null, process.env.NODE_ENV !== "production" && local);
}

export const app = express();
// Detrás de un proxy, req.ip debe ser la IP real del cliente (para el freno de intentos).
if (process.env.TRUST_PROXY) app.set("trust proxy", process.env.TRUST_PROXY);

app.use(cors({ origin: origenPermitido }));
// La foto del voucher viaja en base64: solo esa ruta acepta hasta 3 MB; el resto, 100 kB.
app.use("/api/deposit/pending", bodyParser.json({ limit: "3mb" }));
app.use(bodyParser.json({ limit: "100kb" }));

app.use("/auth", authRoutes);
// Todas las rutas de /api exigen un JWT valido; el usuario sale del token, no del cuerpo.
app.use("/api", requireAuth, apiRoutes);

app.get("/", (req, res) => {
  res.send("FlashPay Backend is running");
});
