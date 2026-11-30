// backend/src/modules/exchange/exchange.controller.ts
import { Response } from "express";
import { AuthRequest } from "../../types";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { ExchangeService } from "./exchange.service";

export class ExchangeController {
  static requestExchange = asyncHandler<AuthRequest>(
    async (req, res: Response) => {
      const result = await ExchangeService.requestExchange(
        String(req.params.id),
        req.user!.id,
      );
      res.status(201).json(result);
    },
  );

  static getMyHistory = asyncHandler<AuthRequest>(
    async (req, res: Response) => {
      const history = await ExchangeService.getUserHistory(req.user!.id);
      res.json(history);
    },
  );
}
