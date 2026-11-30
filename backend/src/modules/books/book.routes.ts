import { Router } from "express";
import { BookController } from "./book.controller";
import { authenticate } from "../../shared/middlewares/auth.middleware";
import { uploadPhoto } from "../../shared/middlewares/upload.middleware";
import { validateBody } from "../../shared/middlewares/validate.middleware";
import {
  createBookSchema,
  updateBookSchema,
} from "../../shared/validators/book.validator";

const router = Router();

router.get("/", BookController.getAll);
router.get("/my", authenticate, BookController.getMyBooks);
router.get("/:id", BookController.getOne);

router.post(
  "/",
  authenticate,
  uploadPhoto.single("photoFile"),
  validateBody(createBookSchema),
  BookController.create,
);

router.patch(
  "/:id",
  authenticate,
  uploadPhoto.single("photoFile"),
  validateBody(updateBookSchema),
  BookController.update,
);

router.delete("/:id", authenticate, BookController.delete);

export default router;
