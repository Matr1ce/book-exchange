import { Router } from "express";
import rateLimit from "express-rate-limit";
import { BookController } from "../controllers/book.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { uploadPhoto } from "../middlewares/upload.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import {
  createBookSchema,
  updateBookSchema,
} from "../validators/book.validator";

const router = Router();

const exchangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Забагато запитів на обмін. Спробуйте пізніше." },
});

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
router.post(
  "/:id/exchange",
  authenticate,
  exchangeLimiter,
  BookController.requestExchange,
);

export default router;
