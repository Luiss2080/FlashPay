import { Router } from "express";
import { login, register } from "../controllers/authController";
import { pedirCodigo, restablecerClave, verificarCodigo } from "../controllers/recuperarController";

const router = Router();

router.post("/login", login);
router.post("/register", register);
// Recuperar la contraseña con un código de 6 dígitos.
router.post("/forgot-password", pedirCodigo);
router.post("/verify-code", verificarCodigo);
router.post("/reset-password", restablecerClave);

export default router;
