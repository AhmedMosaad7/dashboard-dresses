/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { userRepository } from "../repositories/user.repository";
import { NotFoundError, ValidationError } from "../utils/errors";
import {
  createUserSchema,
  updateUserSchema,
} from "../validations/user.validator";
import type { PaginationOptions } from "@/types/api.type";
import { buildSearchFilter } from "../utils/query";
import { FilterQuery } from "mongoose";
import { IUser } from "@/types";
import { hashPassword } from "../utils/password";

class UserService extends BaseService {
  private userRepository = userRepository;

  constructor() {
    super();
  }

  async create(userData: any) {
    const data = this.validate(createUserSchema, userData);

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ValidationError("User with this email already exists", [
        {
          path: "email",
          message: "This email is already registered",
        },
      ]);
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create user
    const user = await this.userRepository.create({
      ...data,
      password: hashedPassword,
    });

    return user;
  }

  async findById(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return user;
  }

  async findAll(
    search?: string,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: IUser[]; total: number }> {
    const filter: FilterQuery<IUser> = {
      ...buildSearchFilter<IUser>(["name", "email"], search),
    };

    const page = limit > 0 ? Math.floor(skip / limit) + 1 : 1;
    const result = await this.userRepository.findAll(filter, {
      page,
      limit,
      sort: "createdAt",
      order: "desc",
    });

    // Remove passwords from all users
    const items = result.data.map((user: any) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...userWithoutPassword } = user.toObject ? user.toObject() : user;
      return userWithoutPassword;
    });

    return { items, total: result.total };
  }

  async update(id: string, userData: any) {
    const data = this.validate(updateUserSchema, userData);

    // If email is being changed, check if it already exists
    if (data.email) {
      const existingUser = await this.userRepository.findByEmail(data.email);
      if (existingUser && existingUser._id.toString() !== id) {
        throw new ValidationError("User with this email already exists", [
          {
            path: "email",
            message: "This email is already registered",
          },
        ]);
      }
    }

    const user = await this.userRepository.update(id, data);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return user;
  }

  async delete(id: string) {
    const deleted = await this.userRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("User not found");
    }
    return { message: "User deleted successfully" };
  }

  async searchUsers(searchTerm: string, options: PaginationOptions) {
    return await this.userRepository.searchUsers(searchTerm, options);
  }
}

export const userService = new UserService();
