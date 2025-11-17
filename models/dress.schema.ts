import { Schema } from 'mongoose';

export const DressSchema = new Schema(
  {
    code: {
      type: Number,
      required: [true, 'Dress code is required'],
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Dress name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    dressOwner: {
      type: String,
      required: [true, 'Dress owner is required'],
      trim: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      required: [true, 'Branch is required'],
    },
    relatedDresses: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Dress',
      },
    ],
    color: {
      type: String,
      trim: true,
    },
    size: {
      type: String,
      trim: true,
    },
    rentalPrice: {
      type: Number,
      required: [true, 'Rental price is required'],
      min: [0, 'Rental price must be positive'],
    },
    // Effective rental price after applying best active discount
    effectiveRentalPrice: {
      type: Number,
      min: [0, 'Effective rental price must be positive'],
    },
    costPrice: {
      type: Number,
      required: [true, 'Cost price is required'],
      min: [0, 'Cost price must be positive'],
    },
    photos: [
      {
        type: String,
      },
    ],
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
DressSchema.index({ branch: 1, isAvailable: 1 });
DressSchema.index({ category: 1 });
DressSchema.index({ dressOwner: 1 });
DressSchema.index({ name: 'text', description: 'text' });


