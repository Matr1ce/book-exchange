import { z } from "zod";

const photoUrlSchema = z
  .union([
    z.string().trim().url("Photo must be a valid URL"),
    z
      .string()
      .trim()
      .regex(/^\/uploads\/[a-zA-Z0-9._-]+$/, "Invalid photo path"),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((val) => (val === "" ? null : val));

export const createBookSchema = z.object({
  name: z
    .string({ error: "Book name is required" })
    .trim()
    .min(1, "Book name is required")
    .max(200),
  author: z
    .string({ error: "Author is required" })
    .trim()
    .min(1, "Author is required")
    .max(150),
  photo: photoUrlSchema,
});

export const updateBookSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Book name cannot be empty")
    .max(200)
    .optional(),
  author: z
    .string()
    .trim()
    .min(1, "Author cannot be empty")
    .max(150)
    .optional(),
  photo: photoUrlSchema,
});
