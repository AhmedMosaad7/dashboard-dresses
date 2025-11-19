import { z } from 'zod';

export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Customer name is required').trim(),
  phone: z.string().min(1, 'Phone is required').trim(),
  nationalId: z.string().min(1, 'National ID is required').trim(),
  address: z.string().min(1, 'Address is required').trim(),
});

export const updateCustomerSchema = z.object({
  name: z.string().min(1, 'Customer name cannot be empty').trim().optional(),
  phone: z.string().min(1, 'Phone cannot be empty').trim().optional(),
  nationalId: z.string().min(1, 'National ID cannot be empty').trim().optional(),
  address: z.string().min(1, 'Address cannot be empty').trim().optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;













