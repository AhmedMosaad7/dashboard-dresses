import { Document } from 'mongoose';

export interface IDress extends Document {
  _id: string;
  name: string;
  description: string;
  dressOwner: string;
  category: string;
  branch: string;
  relatedDresses: string[];
  color: string;
  size: string;
  rentalPrice: number;
  costPrice: number;
  photos: string[];
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDressDTO {
  name: string;
  description: string;
  dressOwner: string;
  category: string;
  branch: string;
  relatedDresses?: string[];
  color: string;
  size: string;
  rentalPrice: number;
  costPrice: number;
  photos?: string[];
}

export interface UpdateDressDTO {
  name?: string;
  description?: string;
  dressOwner?: string;
  category?: string;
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
  name: string;
  description: string;
  dressOwner: string;
  category: {
    _id: string;
    name: string;
  };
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
  costPrice: number;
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

