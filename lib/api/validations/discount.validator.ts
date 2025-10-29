import { z } from 'zod';
import { DISCOUNT_TYPE, DISCOUNT_APPLY_TO } from '@/lib/constants';

export const createDiscountSchema = z.object({
  type: z.enum([DISCOUNT_TYPE.FIXED, DISCOUNT_TYPE.PERCENTAGE], {
    errorMap: () => ({ message: 'Invalid discount type' }),
  }),
  value: z.number().min(0, 'Discount value must be positive'),
  applyTo: z.enum([DISCOUNT_APPLY_TO.ALL, DISCOUNT_APPLY_TO.CATEGORY, DISCOUNT_APPLY_TO.BRANCH], {
    errorMap: () => ({ message: 'Invalid apply to value' }),
  }),
  targetId: z.string().optional(),
  startDate: z.string().or(z.date()).transform((val) => new Date(val)),
  endDate: z.string().or(z.date()).transform((val) => new Date(val)),
}).refine(
  (data) => {
    if (data.type === DISCOUNT_TYPE.PERCENTAGE && data.value > 100) {
      return false;
    }
    return true;
  },
  { message: 'Percentage discount cannot exceed 100%', path: ['value'] }
).refine(
  (data) => {
    if (data.applyTo !== DISCOUNT_APPLY_TO.ALL && !data.targetId) {
      return false;
    }
    return true;
  },
  { message: 'Target ID is required when applying to category or branch', path: ['targetId'] }
).refine(
  (data) => data.endDate > data.startDate,
  { message: 'End date must be after start date', path: ['endDate'] }
);

export const updateDiscountSchema = z.object({
  type: z.enum([DISCOUNT_TYPE.FIXED, DISCOUNT_TYPE.PERCENTAGE]).optional(),
  value: z.number().min(0, 'Discount value must be positive').optional(),
  applyTo: z.enum([DISCOUNT_APPLY_TO.ALL, DISCOUNT_APPLY_TO.CATEGORY, DISCOUNT_APPLY_TO.BRANCH]).optional(),
  targetId: z.string().optional(),
  startDate: z.string().or(z.date()).transform((val) => new Date(val)).optional(),
  endDate: z.string().or(z.date()).transform((val) => new Date(val)).optional(),
  isActive: z.boolean().optional(),
});

export type CreateDiscountInput = z.infer<typeof createDiscountSchema>;
export type UpdateDiscountInput = z.infer<typeof updateDiscountSchema>;

