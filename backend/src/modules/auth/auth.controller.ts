import { Request, Response } from "express";
import { AuthRequest } from "../../types";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { AuthService } from "./auth.service";

export class AuthController {
  static register = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    const result = await AuthService.register(name, email, password);
    res.status(201).json(result);
  });

  static login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);
    res.json(result);
  });

  static me = asyncHandler<AuthRequest>(async (req, res: Response) => {
    const profile = await AuthService.getMe(req.user!.id);
    res.json(profile);
  });

  static updateProfile = asyncHandler<AuthRequest>(
    async (req, res: Response) => {
      const avatarUrl = req.file
        ? `/uploads/${req.file.filename}`
        : req.body.avatarUrl;
      const updated = await AuthService.updateProfile(req.user!.id, {
        ...req.body,
        ...(avatarUrl !== undefined && { avatarUrl }),
      });
      res.json(updated);
    },
  );
}
