import { Router } from "express";
import { UserController } from "./user.controller";
import { authenticate } from "../../shared/middlewares/auth.middleware";
import { requireRole } from "../../shared/middlewares/role.middleware";
import { validateBody } from "../../shared/middlewares/validate.middleware";
import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
} from "../../shared/validators/user.validator";

const router = Router();

router.use(authenticate, requireRole("admin"));

router.get("/", UserController.getAll);
router.get("/:id", UserController.getOne);
router.post("/", validateBody(adminCreateUserSchema), UserController.create);
router.patch(
  "/:id",
  validateBody(adminUpdateUserSchema),
  UserController.update,
);
router.delete("/:id", UserController.delete);

export default router;
