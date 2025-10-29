import { FilterQuery } from 'mongoose';
import { User } from '@/models';
import { IUser, CreateUserDTO, UpdateUserDTO } from '@/types';

export class UserRepository {
  async create(data: CreateUserDTO): Promise<IUser> {
    const user = new User(data);
    return await user.save();
  }

  async findById(id: string): Promise<IUser | null> {
    return await User.findById(id).select('-password').exec();
  }

  async findByIdWithPassword(id: string): Promise<IUser | null> {
    return await User.findById(id).exec();
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return await User.findOne({ email }).exec();
  }

  async findAll(
    filter: FilterQuery<IUser>,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: IUser[]; total: number }> {
    const [items, total] = await Promise.all([
      User.find(filter).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }).exec(),
      User.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async update(id: string, data: UpdateUserDTO): Promise<IUser | null> {
    return await User.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .select('-password')
      .exec();
  }

  async updatePassword(id: string, hashedPassword: string): Promise<IUser | null> {
    return await User.findByIdAndUpdate(
      id,
      { password: hashedPassword },
      { new: true, runValidators: true }
    )
      .select('-password')
      .exec();
  }

  async delete(id: string): Promise<IUser | null> {
    return await User.findByIdAndDelete(id).select('-password').exec();
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await User.countDocuments({ email }).exec();
    return count > 0;
  }
}

export const userRepository = new UserRepository();

