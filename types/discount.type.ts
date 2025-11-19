import { Document } from 'mongoose';

export type DiscountType = 'fixed' | 'percentage';
export type DiscountApplyTo = 'all' | 'category' | 'branch';

export interface IDiscount extends Document {
  _id: string;
  type: DiscountType;
  value: number;
  applyTo: DiscountApplyTo;
  targetId?: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDiscountDTO {
  type: DiscountType;
  value: number;
  applyTo: DiscountApplyTo;
  targetId?: string;
  startDate: Date;
  endDate: Date;
}

export interface UpdateDiscountDTO {
  type?: DiscountType;
  value?: number;
  applyTo?: DiscountApplyTo;
  targetId?: string;
  startDate?: Date;
  endDate?: Date;
  isActive?: boolean;
}

export interface DiscountResponseDTO {
  _id: string;
  type: DiscountType;
  value: number;
  applyTo: DiscountApplyTo;
  targetId?: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CalculateDiscountDTO {
  dressId: string;
  originalPrice: number;
}

export interface CalculatedDiscountResult {
  originalPrice: number;
  discountApplied: boolean;
  discountAmount: number;
  finalPrice: number;
  discount?: DiscountResponseDTO;
}













