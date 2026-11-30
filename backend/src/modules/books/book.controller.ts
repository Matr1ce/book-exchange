import { Request, Response } from "express";
import { AuthRequest } from "../../types";
import { asyncHandler } from "../../shared/utils/asyncHandler";
import { BookService } from "./book.service";

export class BookController {
  static getAll = asyncHandler(async (req: Request, res: Response) => {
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
  });

  static getMyBooks = asyncHandler<AuthRequest>(async (req, res: Response) => {
    const books = await BookService.getMyBooks(req.user!.id);
    res.json(books);
  });

  static getOne = asyncHandler(async (req: Request, res: Response) => {
    const book = await BookService.getById(String(req.params.id));
    res.json(book);
  });

  static create = asyncHandler<AuthRequest>(async (req, res: Response) => {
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
  });

  static update = asyncHandler<AuthRequest>(async (req, res: Response) => {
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
  });

  static delete = asyncHandler<AuthRequest>(async (req, res: Response) => {
    await BookService.delete(
      String(req.params.id),
      req.user!.id,
      req.user!.role,
    );
    res.status(204).send();
  });
}
