import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string().trim()
    .min(3, "username must be minimum of 3 characters")
    .max(30, "username must be only 30 characters")
    .regex(
    /^[a-zA-Z0-9_]+$/,
    "Username can contain only letters, numbers and underscores",
  ),
  email: z.string().email("Invalid Email").trim(),
  password:z.string().trim().min(8,"password must be atleast 8 character"),
  confirmPassword:z.string().trim().min(8,"Confirm Password must be atleast 8 character"),
  referralCode:z.string().trim().optional()
});

export const loginSchema = z.object({
    username: z
    .string().trim()
    .min(3, "username must be minimum of 3 characters")
    .max(30, "username must be only 30 characters").optional(),
    email:z.string().trim().email("Invalid email").optional(),
    password:z.string().trim()
}).refine((data)=> data.email || data.username,{
    success:false,
    message:"Email or Username is required",
    path:["email"],
})

export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid Email").trim(),
  token : z.string().trim(),
  password:z.string().trim().min(8,"password must be atleast 8 character"),
  confirmPassword:z.string().trim().min(8,"Confirm Password must be atleast 8 character"),
});