import { Document } from 'mongoose';

export interface ICustomer extends Document {
  _id: string;
  name: string;
  phone: string;
  nationalId: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCustomerDTO {
  name: string;
  phone: string;
  nationalId: string;
  address: string;
}

export interface UpdateCustomerDTO {
  name?: string;
  phone?: string;
  nationalId?: string;
  address?: string;
}

export interface CustomerResponseDTO {
  _id: string;
  name: string;
  phone: string;
  nationalId: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}













