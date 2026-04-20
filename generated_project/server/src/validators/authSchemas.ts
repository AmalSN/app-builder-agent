import { z } from "zod";

/**
 * Schema for user registration.
 * - Password length is aligned with common bcrypt limits (72 chars) and basic security minimums.
 */
export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

/**
 * Schema for user login.
 * - Password is required but may be any non-empty string.
 */
export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
