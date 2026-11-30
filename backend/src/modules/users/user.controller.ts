import { Response } from "express";
import { AuthRequest } from "../../types";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { UserService } from "./user.service";

export class UserController {
  static getAll = asyncHandler<AuthRequest>(async (_req, res: Response) => {
    const users = await UserService.getAll();
    res.json(users);
  });

  static getOne = asyncHandler<AuthRequest>(async (req, res: Response) => {
    const user = await UserService.getById(String(req.params.id));
    res.json(user);
  });

  static create = asyncHandler<AuthRequest>(async (req, res: Response) => {
    const user = await UserService.create(req.body);
    res.status(201).json(user);
  });

  static update = asyncHandler<AuthRequest>(async (req, res: Response) => {
    const user = await UserService.update(
      String(req.params.id),
      req.body,
      req.user!.id,
    );
    res.json(user);
  });

  static delete = asyncHandler<AuthRequest>(async (req, res: Response) => {
    await UserService.delete(String(req.params.id), req.user!.id);
    res.status(204).send();
  });
}
