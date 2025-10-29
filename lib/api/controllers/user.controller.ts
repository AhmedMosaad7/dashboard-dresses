import { userRepository } from '../repositories/user.repository';
import { hashPassword } from '../utils/password';
import { NotFoundError, ValidationError } from '../utils/errors';
import { createUserSchema, updateUserSchema, CreateUserInput, UpdateUserInput } from '../validations/user.validator';
import { buildSearchFilter } from '../utils/query';
import { FilterQuery } from 'mongoose';
import { IUser } from '@/types';

export class UserController {
  async create(data: unknown) {
    const validatedData = createUserSchema.parse(data) as CreateUserInput;

    // Check if user already exists
    const existingUser = await userRepository.findByEmail(validatedData.email);
    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create user
    const user = await userRepository.create({
      ...validatedData,
      password: hashedPassword,
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    return userResponse;
  }

  async findById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async findAll(search?: string, skip?: number, limit?: number, branchIds?: string[] | null) {
    const filter: FilterQuery<IUser> = {
      ...buildSearchFilter<IUser>(['name', 'email'], search),
    };

    // If branch admin, filter users that have access to same branches
    if (branchIds && branchIds.length > 0) {
      filter.assignedBranches = { $in: branchIds };
    }

    return await userRepository.findAll(filter, skip, limit);
  }

  async update(id: string, data: unknown) {
    const validatedData = updateUserSchema.parse(data) as UpdateUserInput;

    // Check if email is being changed and if it already exists
    if (validatedData.email) {
      const existingUser = await userRepository.findByEmail(validatedData.email);
      if (existingUser && existingUser._id.toString() !== id) {
        throw new ValidationError('User with this email already exists');
      }
    }

    const user = await userRepository.update(id, validatedData);
    if (!user) {
      throw new NotFoundError('User');
    }

    return user;
  }

  async delete(id: string) {
    const user = await userRepository.delete(id);
    if (!user) {
      throw new NotFoundError('User');
    }
    return { message: 'User deleted successfully' };
  }
}

export const userController = new UserController();

