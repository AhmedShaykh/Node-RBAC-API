import AuthRoutes from "./auth.routes.js";
import PostRoutes from "./post.routes.js";
import UserRoutes from "./user.routes.js";
import { Router } from "express";

const router = Router();

router.use("/auth", AuthRoutes);

router.use("/posts", PostRoutes);

router.use("/users", UserRoutes);

export default router;