import { z } from 'zod';
import { UserRole } from '../shared/enums/index.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().toLowerCase(),
  password: z.string().min(6).max(120),
  role: z.enum([UserRole.ADMIN, UserRole.OPERATOR]).optional().default(UserRole.OPERATOR)
});

export const loginSchema = z.object({
  email: z.email().toLowerCase(),
  password: z.string().min(1)
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
