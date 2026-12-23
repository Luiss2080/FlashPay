import { Router } from "express";
import { getHomeData } from "../controllers/homeController";
import { createTicket, listTickets, getTicket, closeTicket } from "../controllers/supportController";
import {
  transfer,
  topup,
  payService,
  deposit,
} from "../controllers/operationsController";
import {
  getServices,
  getContacts,
  addContact,
  deleteContact,
  getFrequentContacts,
  getTransactions,
  resolveQR,
} from "../controllers/dataController";
import {
  getNotifications,
  unreadCount,
  markRead,
  markAllRead,
  deleteNotification,
} from "../controllers/notificationsController";
import { getStats } from "../controllers/statsController";
import { cancelarRecarga, crearRecarga, listarRecargas } from "../controllers/recargasController";

const router = Router();

// Dashboard
router.get("/home_data", getHomeData); // Mapped to match PHP url somewhat or new standard? 'home_data.php' was the old one. Let's use clean URLs.

// We will map old PHP paths to new routes in Frontend, or update Frontend to use clean URLs.
// Plan said: "Update Frontend api.ts"
// So we can use clean URLs here.

router.get("/home-data", getHomeData);

// Operations
router.post("/transfer", transfer);
router.post("/topup", topup);
router.post("/deposit", deposit);
router.get("/deposit/pending", listarRecargas);
router.post("/deposit/pending", crearRecarga);
router.delete("/deposit/pending/:id", cancelarRecarga);
router.post("/services", payService); // POST to pay

// Data
router.get("/services", getServices); // GET list
router.get("/contacts", getContacts);
router.get("/contacts/frequent", getFrequentContacts);
router.get("/transactions", getTransactions);
router.get("/stats", getStats);
router.post("/contacts", addContact);
router.delete("/contacts/:id", deleteContact);
router.get("/notifications", getNotifications);
router.get("/notifications/unread-count", unreadCount);
router.post("/notifications/read-all", markAllRead);
router.post("/notifications/:id/read", markRead);
router.delete("/notifications/:id", deleteNotification);
router.get("/resolve-qr", resolveQR);

// User Profile & Settings
import {
  updateProfile,
  updatePassword,
} from "../controllers/userController";
import {
  getLimits,
  setLimits,
  getPreferences,
  updatePreferences,
} from "../controllers/preferencesController";
import { getPromos } from "../controllers/promosController";

router.post("/user/update", updateProfile);
router.post("/user/password", updatePassword);
router.get("/user/limits", getLimits);
router.post("/user/limits", setLimits);
router.get("/user/preferences", getPreferences);
router.put("/user/preferences", updatePreferences);

// Promos
// Promos
router.get("/promos", getPromos);
router.post("/support", createTicket);
router.get("/support", listTickets);
router.get("/support/:id", getTicket);
router.post("/support/:id/close", closeTicket);

// Metas
import {
  getMetas,
  createMeta,
  addFundsMeta,
  deleteMeta,
  withdrawMeta,
} from "../controllers/metasController";

router.get("/metas", getMetas);
router.post("/metas", createMeta);
router.post("/metas/add", addFundsMeta);
router.post("/metas/withdraw", withdrawMeta);
router.delete("/metas/:id", deleteMeta);

export default router;
