import { Router } from "express";
import { forgotPassword, login, register } from "../controllers/authController";

const router = Router();

router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/register", register);

export default router;
