// lib/validations/auth.ts
import { z } from "zod";

const strongPassword = z
  .string()
  .min(8, "Use at least 8 characters")
  .regex(/[A-Z]/, "Add a capital letter")
  .regex(/[a-z]/, "Add a small letter")
  .regex(/[0-9]/, "Add a number")
  .regex(/[^A-Za-z0-9]/, "Add a symbol, such as ! or #");

const email = z
  .string()
  .trim()
  .email("Enter a full email address, like name@example.com");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

// No second password box here or in the reset form: both have a button that
// shows what was typed.
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  /** For their first CV. See lib/start-details.ts. */
  job: z.string().trim().max(100),
  email,
  password: strongPassword,
});

export const forgotPasswordSchema = z.object({
  email,
});

/** What the reset form asks for. The token comes from the link, not the user. */
export const resetPasswordFormSchema = z.object({ password: strongPassword });

/** What the reset form sends. */
export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: strongPassword,
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^(\+254|0)[17]\d{8}$/, "Invalid Kenya phone number").optional().or(z.literal("")),
  location: z.string().optional(),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: strongPassword,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormInput = z.infer<typeof resetPasswordFormSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
