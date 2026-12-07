import UserController from "../controllers/UserController.js";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import { Router } from "express";

const router = Router();

router.get(
    "/",
    authenticate,
    authorize("ADMIN"),
    UserController.index
);

router.put(
    "/:id/role",
    authenticate,
    authorize("ADMIN"),
    UserController.updateRole
);

export default router;