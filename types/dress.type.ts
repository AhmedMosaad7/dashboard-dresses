import { Document } from 'mongoose';
import { IBranch } from './branch.type';
import { ICategory } from './category.type';

export interface IDress extends Document {
  _id: string;
  code: number;
  name: string;
  description: string;
  dressOwner: string;
  categories: ICategory[];
  branch: IBranch;
  relatedDresses: string[];
  color: string;
  size: string;
  rentalPrice: number;
  effectiveRentalPrice?: number;
  costPrice?: number;
  photos: string[];
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDressDTO {
  code: number;
  name: string;
  description: string;
  dressOwner: string;
  categories: string[];
  branch: string;
  relatedDresses?: string[];
  color: string;
  size: string;
  rentalPrice: number;
  costPrice?: number;
  photos?: string[];
}

export interface UpdateDressDTO {
  name?: string;
  code?: number;
  description?: string;
  dressOwner?: string;
  categories?: string[];
  branch?: string;
  relatedDresses?: string[];
  color?: string;
  size?: string;
  rentalPrice?: number;
  costPrice?: number;
  photos?: string[];
  isAvailable?: boolean;
}

export interface DressResponseDTO {
  _id: string;
  code: number;
  name: string;
  description: string;
  dressOwner: string;
  categories: Array<{
    _id: string;
    name: string;
  }>;
  branch: {
    _id: string;
    name: string;
  };
  relatedDresses: Array<{
    _id: string;
    name: string;
    photos: string[];
  }>;
  color: string;
  size: string;
  rentalPrice: number;
  costPrice?: number;
  effectiveRentalPrice: number;
  photos: string[];
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DressFilters {
  branchId?: string;
  categoryId?: string;
  color?: string;
  size?: string;
  available?: string;
}





