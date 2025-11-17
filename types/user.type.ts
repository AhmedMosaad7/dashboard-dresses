import { Document } from 'mongoose';
import { Role } from './permissions.type';

export type ModeratorRole = Role;

export interface IUser extends Document {
  _id: string;
  email: string;
  password: string;
  name: string;
  role: Role;
  assignedBranches: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserDTO {
  email: string;
  password: string;
  name: string;
  role: Role;
  assignedBranches?: string[];
}

export interface UpdateUserDTO {
  email?: string;
  name?: string;
  role?: Role;
  assignedBranches?: string[];
  isActive?: boolean;
}

export interface UserResponseDTO {
  _id: string;
  email: string;
  name: string;
  role: Role;
  assignedBranches: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
}




