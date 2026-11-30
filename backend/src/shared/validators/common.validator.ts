import { z } from "zod";

export const nameField = z
  .string({ error: "Name must be a string" })
  .trim()
  .min(1, "Name is required")
  .max(100, "Name is too long");

export const emailField = z
  .string({ error: "Email must be a string" })
  .trim()
  .toLowerCase()
  .email("Invalid email format");

export const passwordField = z
  .string({ error: "Password must be a string" })
  .min(6, "Password must be at least 6 characters long")
  .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
    message: "Password is too long (max 72 bytes)",
  });

export const uploadedPathField = z
  .string()
  .trim()
  .regex(/^\/uploads\/[a-zA-Z0-9._-]+$/, "Invalid local file path");

export const imageRefField = z
  .union([
    z.string().trim().url("Must be a valid URL"),
    uploadedPathField,
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((val) => (val === "" ? null : val));
