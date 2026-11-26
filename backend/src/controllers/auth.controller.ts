import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { AuthService } from "../services/auth.service";

export class AuthController {
  static async register(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { name, email, password } = req.body;
      const result = await AuthService.register(name, email, password);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async login(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async me(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const profile = await AuthService.getMe(req.user!.id);
      res.json(profile);
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const avatarUrl = req.file
        ? `/uploads/${req.file.filename}`
        : req.body.avatarUrl;
      const updated = await AuthService.updateProfile(req.user!.id, {
        ...req.body,
        ...(avatarUrl !== undefined && { avatarUrl }),
      });
      res.json(updated);
    } catch (error) {
      next(error);
    }
  }
}
