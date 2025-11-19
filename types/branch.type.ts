import { Document } from 'mongoose';

export interface IBranch extends Document {
  _id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBranchDTO {
  name: string;
  address: string;
  phone: string;
}

export interface UpdateBranchDTO {
  name?: string;
  address?: string;
  phone?: string;
  isActive?: boolean;
}

export interface BranchResponseDTO {
  _id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}













