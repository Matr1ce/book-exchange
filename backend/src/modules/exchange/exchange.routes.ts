// backend/src/modules/exchange/exchange.routes.ts
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authenticate } from "../../shared/middlewares/auth.middleware";
import { ExchangeController } from "./exchange.controller";

const router = Router();

const exchangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Забагато запитів на обмін. Спробуйте пізніше." },
});

router.get("/my", authenticate, ExchangeController.getMyHistory);
router.post(
  "/books/:id",
  authenticate,
  exchangeLimiter,
  ExchangeController.requestExchange,
);

export default router;
