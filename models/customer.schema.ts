import mongoose, { Schema } from 'mongoose';
import { ICustomer } from '@/types/customer.type';

const customerSchema = new Schema<ICustomer>(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      unique: true,
      trim: true,
    },
    nationalId: {
      type: String,
      required: [true, 'National ID is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
customerSchema.index({ phone: 1 });
customerSchema.index({ name: 'text' });

export const Customer = mongoose.models.Customer || mongoose.model<ICustomer>('Customer', customerSchema);

