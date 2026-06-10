import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const collegeQuerySchema = z.object({
  search: z.string().optional(),
  state: z.string().optional(),
  type: z.enum(["GOVERNMENT", "PRIVATE", "DEEMED"]).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxFees: z.coerce.number().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(12),
  sort: z.enum(["rating", "fees", "name"]).default("rating"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CollegeQueryInput = z.infer<typeof collegeQuerySchema>;
