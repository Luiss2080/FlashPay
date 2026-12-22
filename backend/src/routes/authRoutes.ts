import { Router } from "express";
import { forgotPassword, login } from "../controllers/authController";

const router = Router();

router.post("/login", login);
router.post("/forgot-password", forgotPassword);

export default router;
