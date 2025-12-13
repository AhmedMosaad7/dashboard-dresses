import { Document } from 'mongoose';

export interface IBranch extends Document {
  _id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  latitude?: number;
  longitude?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBranchDTO {
  name: string;
  address: string;
  phone: string;
  latitude?: number;
  longitude?: number;
}

export interface UpdateBranchDTO {
  name?: string;
  address?: string;
  phone?: string;
  isActive?: boolean;
  latitude?: number;
  longitude?: number;
}

export interface BranchResponseDTO {
  _id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  latitude?: number;
  longitude?: number;
  createdAt: Date;
  updatedAt: Date;
}













