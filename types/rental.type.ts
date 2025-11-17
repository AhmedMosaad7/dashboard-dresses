import { Document } from 'mongoose';
import { IDress } from './dress.type';
import { ICustomer } from './customer.type';

export type RentalStatus = 'pending' | 'active' | 'completed' | 'cancelled';

export interface IRental extends Document {
  _id: string;
  dress: IDress;
  customer: ICustomer;
  rentPrice: number;
  deposit: number;
  remainingPrice: number;
  startDate: Date;
  endDate: Date;
  status: RentalStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRentalDTO {
  dress: string;
  customer: string;
  rentPrice?: number;
  deposit: number;
  startDate: Date;
  endDate: Date;
  notes?: string;
}

export interface UpdateRentalDTO {
  rentPrice?: number;
  deposit?: number;
  remainingPrice?: number;
  startDate?: Date;
  endDate?: Date;
  status?: RentalStatus;
  notes?: string;
}

export interface RentalResponseDTO {
  _id: string;
  dress: {
    _id: string;
    name: string;
    photos: string[];
    branch: {
      _id: string;
      name: string;
    };
  };
  customer: {
    _id: string;
    name: string;
    phone: string;
  };
  rentPrice: number;
  deposit: number;
  remainingPrice: number;
  startDate: Date;
  endDate: Date;
  status: RentalStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RentalFilters {
  status?: string;
  branchId?: string;
  customerId?: string;
  dressId?: string;
  dateFrom?: string;
  dateTo?: string;
}

