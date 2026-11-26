import { z } from "zod";

const passwordRule = z
  .string({ error: "Password must be a string" })
  .min(6, "Password must be at least 6 characters long")
  .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
    message: "Password is too long (max 72 bytes)",
  });

const uploadedPathRule = z
  .string()
  .trim()
  .regex(/^\/uploads\/[a-zA-Z0-9._-]+$/);

export const registerSchema = z.object({
  name: z
    .string({ error: "Name must be a string" })
    .trim()
    .min(1, "Name is required")
    .max(100),
  email: z
    .string({ error: "Email must be a string" })
    .trim()
    .toLowerCase()
    .email("Invalid email"),
  password: passwordRule,
});

export const loginSchema = z.object({
  email: z
    .string({ error: "Email must be a string" })
    .trim()
    .toLowerCase()
    .email("Invalid email"),
  password: z
    .string({ error: "Password must be a string" })
    .min(1, "Password is required"),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1, "Name cannot be empty").max(100).optional(),
    email: z.string().trim().toLowerCase().email("Invalid email").optional(),
    avatarUrl: z
      .union([
        z.string().trim().url("Invalid avatar URL"),
        uploadedPathRule,
        z.literal(""),
        z.null(),
      ])
      .optional()
      .transform((v) => (v === "" ? null : v)),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
