import mongoose, { Schema } from 'mongoose';
import { IDiscount } from '@/types/discount.type';
import { DISCOUNT_TYPE, DISCOUNT_APPLY_TO } from '@/lib/constants';

export const DiscountSchema = new Schema<IDiscount>(
  {
    type: {
      type: String,
      enum: Object.values(DISCOUNT_TYPE),
      required: [true, 'Discount type is required'],
    },
    value: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0, 'Discount value must be positive'],
    },
    applyTo: {
      type: String,
      enum: Object.values(DISCOUNT_APPLY_TO),
      required: [true, 'Apply to field is required'],
    },
    targetId: {
      type: Schema.Types.ObjectId,
      refPath: 'applyToModel',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Validate that percentage discounts don't exceed 100%
DiscountSchema.pre('save', function (next) {
  if (this.type === DISCOUNT_TYPE.PERCENTAGE && this.value > 100) {
    next(new Error('Percentage discount cannot exceed 100%'));
  }
  next();
});

// Validate date range
DiscountSchema.pre('save', function (next) {
  if (this.endDate <= this.startDate) {
    next(new Error('End date must be after start date'));
  }
  next();
});

// Indexes for faster queries
DiscountSchema.index({ isActive: 1, startDate: 1, endDate: 1 });
DiscountSchema.index({ applyTo: 1, targetId: 1 });









