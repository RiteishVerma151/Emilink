import { z } from "zod";

export const redirectUrlSchema = z.object({
  shortCode: z
    .string()
    .trim()
    .min(3, "Short code must be at least 3 characters")
    .max(15, "Short code cannot exceed 15 characters"),
});

export const verifyAndRedirectSchema = z.object({
  shortCode: z
    .string()
    .trim()
    .min(3, "Short code must be at least 3 characters")
    .max(15, "Short code cannot exceed 15 characters"),
  password: z
    .string()
    .trim()
    .min(8, "Password must be at least 8 characters")
    .max(15, "Password cannot exceed 15 characters"),
})