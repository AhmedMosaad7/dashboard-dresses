import { z } from 'zod';

export const createReviewSchema = z.object({
  dressId: z.string().min(1, 'Dress ID is required'),
  phone: z.string().min(1, 'Phone number is required').trim(),
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  comment: z.string().min(1, 'Comment is required').max(1000, 'Comment cannot exceed 1000 characters').trim(),
});

export const updateReviewSchema = z.object({
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5').optional(),
  comment: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment cannot exceed 1000 characters').trim().optional(),
  isActive: z.boolean().optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;

