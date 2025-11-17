import { z } from 'zod';
import { RENTAL_STATUS } from '@/lib/constants';

export const createRentalSchema = z.object({
  dress: z.string().min(1, 'Dress is required'),
  customer: z.string().min(1, 'Customer is required'),
  rentPrice: z.number().min(0, 'Rent price must be positive').optional(),
  deposit: z.number().min(0, 'Deposit must be positive'),
  startDate: z.string().or(z.date()).transform((val) => new Date(val)),
  endDate: z.string().or(z.date()).transform((val) => new Date(val)),
  notes: z.string().trim().optional(),
}).refine(
  (data) => data.endDate >= data.startDate,
  { message: 'End date must be after or equal to start date', path: ['endDate'] }
);

export const updateRentalSchema = z.object({
  rentPrice: z.number().min(0, 'Rent price must be positive').optional(),
  deposit: z.number().min(0, 'Deposit must be positive').optional(),
  remainingPrice: z.number().min(0, 'Remaining price must be positive').optional(),
  startDate: z.string().or(z.date()).transform((val) => new Date(val)).optional(),
  endDate: z.string().or(z.date()).transform((val) => new Date(val)).optional(),
  status: z.enum([RENTAL_STATUS.ACTIVE, RENTAL_STATUS.COMPLETED, RENTAL_STATUS.CANCELLED]).optional(),
  notes: z.string().trim().optional(),
});

export type CreateRentalInput = z.infer<typeof createRentalSchema>;
export type UpdateRentalInput = z.infer<typeof updateRentalSchema>;

