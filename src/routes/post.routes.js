import PostController from "../controllers/PostController.js";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import { Router } from "express";

const router = Router();

router.get(
    "/",
    authenticate,
    authorize("USER", "EDITOR", "ADMIN"),
    PostController.index
);

router.get(
    "/:id",
    authenticate,
    authorize("USER", "EDITOR", "ADMIN"),
    PostController.show
);

router.post(
    "/",
    authenticate,
    authorize("EDITOR", "ADMIN"),
    PostController.store
);

router.put(
    "/:id",
    authenticate,
    authorize("EDITOR", "ADMIN"),
    PostController.update
);

router.delete(
    "/:id",
    authenticate,
    authorize("ADMIN"),
    PostController.destroy
);

export default router;