import mongoose, { Schema } from 'mongoose';
import { IRental } from '@/types/rental.type';
import { RENTAL_STATUS } from '@/lib/constants';

const rentalSchema = new Schema<IRental>(
  {
    dress: {
      type: Schema.Types.ObjectId,
      ref: 'Dress',
      required: [true, 'Dress is required'],
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer is required'],
    },
    rentPrice: {
      type: Number,
      required: [true, 'Rent price is required'],
      min: [0, 'Rent price must be positive'],
    },
    deposit: {
      type: Number,
      required: [true, 'Deposit is required'],
      min: [0, 'Deposit must be positive'],
    },
    remainingPrice: {
      type: Number,
      default: 0,
      min: [0, 'Remaining price must be positive'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    status: {
      type: String,
      enum: Object.values(RENTAL_STATUS),
      default: RENTAL_STATUS.ACTIVE,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate remaining price before saving
rentalSchema.pre('save', function (next) {
  if (this.isModified('rentPrice') || this.isModified('deposit')) {
    this.remainingPrice = Math.max(0, this.rentPrice - this.deposit);
  }
  next();
});

// Indexes for faster queries
rentalSchema.index({ status: 1 });
rentalSchema.index({ dress: 1 });
rentalSchema.index({ customer: 1 });
rentalSchema.index({ startDate: 1, endDate: 1 });

export const Rental = mongoose.models.Rental || mongoose.model<IRental>('Rental', rentalSchema);

