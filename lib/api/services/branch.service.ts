import { FilterQuery } from 'mongoose';
import { branchRepository } from '../repositories/branch.repository';
import { NotFoundError } from '../utils/errors';
import { IBranch, CreateBranchDTO, UpdateBranchDTO } from '@/types';
import { buildSearchFilter } from '../utils/query';

export class BranchService {
  async create(data: CreateBranchDTO): Promise<IBranch> {
    return await branchRepository.create(data);
  }

  async findById(id: string): Promise<IBranch> {
    const branch = await branchRepository.findById(id);
    if (!branch) {
      throw new NotFoundError('Branch');
    }
    return branch;
  }

  async findAll(
    search?: string,
    skip: number = 0,
    limit: number = 10,
    branchIds?: string[] | null
  ): Promise<{ items: IBranch[]; total: number }> {
    const filter: FilterQuery<IBranch> = {
      ...buildSearchFilter<IBranch>(['name', 'address'], search),
    };

    // If branchIds is provided (not null), filter by those branches
    if (branchIds && branchIds.length > 0) {
      filter._id = { $in: branchIds };
    }

    return await branchRepository.findAll(filter, skip, limit);
  }

  async update(id: string, data: UpdateBranchDTO): Promise<IBranch> {
    const branch = await branchRepository.update(id, data);
    if (!branch) {
      throw new NotFoundError('Branch');
    }
    return branch;
  }

  async delete(id: string): Promise<void> {
    const branch = await branchRepository.delete(id);
    if (!branch) {
      throw new NotFoundError('Branch');
    }
  }
}

export const branchService = new BranchService();

