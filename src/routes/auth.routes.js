import AuthController from "../controllers/AuthController.js";
import authenticate from "../middleware/auth.middleware.js";
import { Router } from "express";

const router = Router();

router.post("/register", AuthController.register);

router.post("/login", AuthController.login);

router.get("/me", authenticate, AuthController.me);

export default router;