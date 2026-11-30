import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { AppError } from "../../types";

interface KnownErr {
  name?: string;
  type?: string;
  errors?: Array<{ message: string; path?: string }>;
}

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error(err);

  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File size must not exceed 5MB."
        : err.message;
    res.status(400).json({ error: message });
    return;
  }

  const e = err as KnownErr;

  if (e.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON payload." });
    return;
  }

  if (e.type === "entity.too.large") {
    res.status(413).json({ error: "Payload too large." });
    return;
  }

  if (e.name === "SequelizeUniqueConstraintError") {
    const field = e.errors?.[0]?.path;
    const message =
      field === "email"
        ? "Record with this email already exists."
        : "Такий запис уже існує.";
    res.status(409).json({ error: message });
    return;
  }

  if (e.name === "SequelizeValidationError" && e.errors) {
    res
      .status(400)
      .json({ error: e.errors.map((item) => item.message).join(", ") });
    return;
  }

  res.status(500).json({ error: "Internal Server Error" });
};
