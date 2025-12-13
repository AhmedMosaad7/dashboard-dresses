import { z } from 'zod';

export const createDressSchema = z.object({
  code: z.preprocess(
    (val) => (typeof val === 'number' ? String(val) : val),
    z.string().min(1, 'Dress code is required').trim()
  ),
  name: z.string().min(1, 'Dress name is required').trim(),
  description: z.string().min(1, 'Description is required').trim(),
  dressOwner: z.string().min(1, 'Dress owner is required').trim(),
  categories: z.array(z.string()).min(1, 'At least one category is required'),
  branch: z.string().min(1, 'Branch is required'),
  relatedDresses: z.array(z.string()).optional().default([]),
  color: z.string().trim().min(1, 'Color is required'),
  size: z.string().trim().min(1, 'Size is required'),
  rentalPrice: z.number().min(0, 'Rental price must be positive'),
  costPrice: z.number().min(0, 'Cost price must be positive').optional(),
  photos: z.array(z.string().url('Invalid photo URL')).optional().default([]),
});

export const updateDressSchema = z.object({
  code: z.preprocess(
    (val) => (val === undefined ? undefined : (typeof val === 'number' ? String(val) : val)),
    z.string().min(1, 'Dress code is required').trim().optional()
  ),
  name: z.string().min(1, 'Dress name cannot be empty').trim().optional(),
  description: z.string().min(1, 'Description cannot be empty').trim().optional(),
  dressOwner: z.string().min(1, 'Dress owner cannot be empty').trim().optional(),
  categories: z.array(z.string()).optional(),
  branch: z.string().optional(),
  relatedDresses: z.array(z.string()).optional(),
  color: z.string().trim().optional(),
  size: z.string().trim().optional(),
  rentalPrice: z.number().min(0, 'Rental price must be positive').optional(),
  costPrice: z.number().min(0, 'Cost price must be positive').optional().nullable(),
  photos: z.array(z.string().url('Invalid photo URL')).optional(),
  isAvailable: z.boolean().optional(),
});

export type CreateDressInput = z.infer<typeof createDressSchema>;
export type UpdateDressInput = z.infer<typeof updateDressSchema>;









