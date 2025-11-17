/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { UserModel } from "@/models";
import type { IUser } from "@/types";
import type { PaginationOptions } from "@/types/api.type";

class UserRepository extends BaseRepository<any> {
  constructor() {
    super(UserModel);
  }

  async findById(id: string): Promise<IUser | null> {
    const user = await super.findById(id);
    if (user) {
      // Remove password from response
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...userWithoutPassword } = user.toObject ? user.toObject() : user;
      return userWithoutPassword as IUser;
    }
    return user;
  }

  async findByIdWithPassword(id: string): Promise<IUser | null> {
    return await super.findById(id);
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return await super.findOne({ email });
  }

  async update(id: string, data: any): Promise<IUser | null> {
    const user = await super.update(id, data);
    if (user) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...userWithoutPassword } = user.toObject ? user.toObject() : user;
      return userWithoutPassword as IUser;
    }
    return user;
  }

  async updatePassword(id: string, hashedPassword: string): Promise<IUser | null> {
    const user = await super.update(id, { password: hashedPassword });
    if (user) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...userWithoutPassword } = user.toObject ? user.toObject() : user;
      return userWithoutPassword as IUser;
    }
    return user;
  }

  async delete(id: string): Promise<IUser | null> {
    const user = await super.delete(id);
    if (user) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...userWithoutPassword } = user.toObject ? user.toObject() : user;
      return userWithoutPassword as IUser;
    }
    return user;
  }

  async existsByEmail(email: string): Promise<boolean> {
    return await super.exists({ email });
  }

  async searchUsers(
    searchTerm: string,
    options: PaginationOptions = { page: 1, limit: 10 }
  ) {
    const filter: FilterQuery<any> = {
      $or: [
        { name: { $regex: searchTerm, $options: "i" } },
        { email: { $regex: searchTerm, $options: "i" } },
      ],
    };

    const result = await super.findAll(filter, options);

    // Remove passwords
    const data = result.data.map((user: any) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...userWithoutPassword } = user.toObject ? user.toObject() : user;
      return userWithoutPassword;
    });

    return { data, total: result.total };
  }
}

export const userRepository = new UserRepository();
