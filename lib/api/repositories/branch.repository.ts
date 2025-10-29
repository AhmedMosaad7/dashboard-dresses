import { FilterQuery } from 'mongoose';
import { Branch } from '@/models';
import { IBranch, CreateBranchDTO, UpdateBranchDTO } from '@/types';

export class BranchRepository {
  async create(data: CreateBranchDTO): Promise<IBranch> {
    const branch = new Branch(data);
    return await branch.save();
  }

  async findById(id: string): Promise<IBranch | null> {
    return await Branch.findById(id).exec();
  }

  async findAll(
    filter: FilterQuery<IBranch>,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: IBranch[]; total: number }> {
    const [items, total] = await Promise.all([
      Branch.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }).exec(),
      Branch.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async update(id: string, data: UpdateBranchDTO): Promise<IBranch | null> {
    return await Branch.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string): Promise<IBranch | null> {
    return await Branch.findByIdAndDelete(id).exec();
  }

  async exists(id: string): Promise<boolean> {
    const count = await Branch.countDocuments({ _id: id }).exec();
    return count > 0;
  }
}

export const branchRepository = new BranchRepository();

