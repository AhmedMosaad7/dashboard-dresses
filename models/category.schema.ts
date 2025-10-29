import mongoose, { Schema } from 'mongoose';
import { ICategory } from '@/types/category.type';

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
categorySchema.index({ name: 1 });

export const Category = mongoose.models.Category || mongoose.model<ICategory>('Category', categorySchema);

