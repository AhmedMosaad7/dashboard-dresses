import mongoose, { Schema } from 'mongoose';
import { IBranch } from '@/types/branch.type';

const branchSchema = new Schema<IBranch>(
  {
    name: {
      type: String,
      required: [true, 'Branch name is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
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

// Index for faster queries
branchSchema.index({ isActive: 1 });

export const Branch = mongoose.models.Branch || mongoose.model<IBranch>('Branch', branchSchema);

