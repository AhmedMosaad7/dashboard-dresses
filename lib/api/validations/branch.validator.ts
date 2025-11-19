import { z } from 'zod';

export const createBranchSchema = z.object({
  name: z.string().min(1, 'Branch name is required').trim(),
  address: z.string().min(1, 'Address is required').trim(),
  phone: z.string().min(1, 'Phone is required').trim(),
});

export const updateBranchSchema = z.object({
  name: z.string().min(1, 'Branch name cannot be empty').trim().optional(),
  address: z.string().min(1, 'Address cannot be empty').trim().optional(),
  phone: z.string().min(1, 'Phone cannot be empty').trim().optional(),
  isActive: z.boolean().optional(),
});

export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;













