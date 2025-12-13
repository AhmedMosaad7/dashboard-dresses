import { Document } from 'mongoose';
import { IDress } from './dress.type';
import { ICustomer } from './customer.type';
import { IRental } from './rental.type';

export interface IReview extends Document {
  _id: string;
  dress: IDress;
  customer: ICustomer;
  rental: IRental;
  rating: number;
  comment: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReviewDTO {
  dressId: string;
  phone: string;
  rating: number;
  comment: string;
}

export interface UpdateReviewDTO {
  rating?: number;
  comment?: string;
  isActive?: boolean;
}

export interface ReviewResponseDTO {
  _id: string;
  dress: {
    _id: string;
    name: string;
    photos: string[];
  };
  customer: {
    _id: string;
    name: string;
  };
  rental: {
    _id: string;
  };
  rating: number;
  comment: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicReviewDTO {
  _id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

