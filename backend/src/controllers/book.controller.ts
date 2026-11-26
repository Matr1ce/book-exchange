import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { BookService } from "../services/book.service";

export class BookController {
  static async getAll(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const search =
        typeof req.query.search === "string" ? req.query.search : undefined;
      const sortBy =
        req.query.sortBy === "name" ||
        req.query.sortBy === "author" ||
        req.query.sortBy === "createdAt"
          ? req.query.sortBy
          : "name";
      const order = req.query.order === "desc" ? "desc" : "asc";
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 6;

      const result = await BookService.getAll({
        search,
        sortBy,
        order,
        page,
        limit,
      });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getMyBooks(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const books = await BookService.getMyBooks(req.user!.id);
      res.json(books);
    } catch (error) {
      next(error);
    }
  }

  static async getOne(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const book = await BookService.getById(String(req.params.id));
      res.json(book);
    } catch (error) {
      next(error);
    }
  }

  static async create(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const photo = req.file
        ? `/uploads/${req.file.filename}`
        : (req.body.photo ?? null);
      const book = await BookService.create(
        {
          name: req.body.name,
          author: req.body.author,
          photo,
        },
        req.user!.id,
      );
      res.status(201).json(book);
    } catch (error) {
      next(error);
    }
  }

  static async update(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const photo = req.file ? `/uploads/${req.file.filename}` : req.body.photo;
      const book = await BookService.update(
        String(req.params.id),
        {
          ...(req.body.name !== undefined && { name: req.body.name }),
          ...(req.body.author !== undefined && { author: req.body.author }),
          ...(photo !== undefined && { photo }),
        },
        req.user!.id,
        req.user!.role,
      );
      res.json(book);
    } catch (error) {
      next(error);
    }
  }

  static async delete(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      await BookService.delete(
        String(req.params.id),
        req.user!.id,
        req.user!.role,
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  static async requestExchange(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await BookService.requestExchange(
        String(req.params.id),
        req.user!.id,
      );
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
}
