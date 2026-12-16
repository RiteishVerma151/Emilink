import { z } from "zod";

export const createShortUrlSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "title should be minimum of 3 characters")
    .max(20, "title can be maximum of 20 characters"),
  originalUrl: z.url("Invalid Url Format").trim(),
  shortCode: z
    .string()
    .trim()
    .min(3, "Short code must be at least 3 characters")
    .max(15, "Short code cannot exceed 15 characters")
    .optional(),
  isProtected: z.boolean(),
  isCustom:z.boolean(),
  password: z
    .string()
    .trim()
    .min(8, "Password must be at least 8 characters")
    .max(15, "Password cannot exceed 15 characters")
    .optional(),
});

export const updateShortUrlSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "title should be minimum of 3 characters")
    .max(20, "title can be maximum of 20 characters"),
  originalUrl: z.url("Invalid Url Format").trim(),
  isProtected: z.boolean(),
  password: z
    .string()
    .trim()
    .min(8, "Password must be at least 8 characters")
    .max(15, "Password cannot exceed 15 characters")
    .optional(),
  currentPassword: z.string().trim().optional(),
});
