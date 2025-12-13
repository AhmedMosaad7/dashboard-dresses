import { Schema } from 'mongoose';

export const ReviewSchema = new Schema(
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
    rental: {
      type: Schema.Types.ObjectId,
      ref: 'Rental',
      required: [true, 'Rental reference is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      required: [true, 'Comment is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
ReviewSchema.index({ dress: 1, isActive: 1 });
ReviewSchema.index({ customer: 1 });
ReviewSchema.index({ isActive: 1 });

// Ensure one review per customer per dress
ReviewSchema.index({ dress: 1, customer: 1 }, { unique: true });

