import { z } from 'zod';
import { ROLES } from '@/lib/constants';

export const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required').trim(),
  role: z.enum([ROLES.SUPER_ADMIN, ROLES.BRANCH_ADMIN], {
    errorMap: () => ({ message: 'Invalid role' }),
  }),
  assignedBranches: z.array(z.string()).optional().default([]),
});

export const updateUserSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  name: z.string().min(1, 'Name cannot be empty').trim().optional(),
  role: z.enum([ROLES.SUPER_ADMIN, ROLES.BRANCH_ADMIN]).optional(),
  assignedBranches: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

