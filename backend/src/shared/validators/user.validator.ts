import { z } from "zod";

export const adminCreateUserSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, "Name is required")
    .max(100),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email"),
  password: z
    .string({ error: "Password is required" })
    .min(6, "Password must be at least 6 characters")
    .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
      message: "Password is too long (max 72 bytes)",
    }),
  role: z.enum(["user", "admin"]).optional().default("user"),
});

export const adminUpdateUserSchema = z
  .object({
    name: z.string().trim().min(1, "Name cannot be empty").max(100).optional(),
    email: z.string().trim().toLowerCase().email("Invalid email").optional(),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
        message: "Password is too long (max 72 bytes)",
      })
      .optional(),
    role: z.enum(["user", "admin"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
