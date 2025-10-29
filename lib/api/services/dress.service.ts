import { FilterQuery } from 'mongoose';
import { dressRepository } from '../repositories/dress.repository';
import { branchRepository } from '../repositories/branch.repository';
import { categoryRepository } from '../repositories/category.repository';
import { NotFoundError, ValidationError } from '../utils/errors';
import { IDress, CreateDressDTO, UpdateDressDTO, DressFilters } from '@/types';
import { buildSearchFilter, parseBoolean } from '../utils/query';

export class DressService {
  async create(data: CreateDressDTO): Promise<IDress> {
    // Validate branch exists
    const branchExists = await branchRepository.exists(data.branch);
    if (!branchExists) {
      throw new ValidationError('Invalid branch ID');
    }

    // Validate category exists
    const categoryExists = await categoryRepository.exists(data.category);
    if (!categoryExists) {
      throw new ValidationError('Invalid category ID');
    }

    return await dressRepository.create(data);
  }

  async findById(id: string): Promise<IDress> {
    const dress = await dressRepository.findById(id, true);
    if (!dress) {
      throw new NotFoundError('Dress');
    }
    return dress;
  }

  async findAll(
    search?: string,
    filters?: DressFilters,
    skip: number = 0,
    limit: number = 10,
    branchIds?: string[] | null
  ): Promise<{ items: IDress[]; total: number }> {
    const filter: FilterQuery<IDress> = {
      ...buildSearchFilter<IDress>(['name', 'description', 'dressOwner'], search),
    };

    // Apply branch filter based on user access
    if (branchIds && branchIds.length > 0) {
      filter.branch = { $in: branchIds };
    } else if (filters?.branchId) {
      filter.branch = filters.branchId;
    }

    // Apply other filters
    if (filters?.categoryId) {
      filter.category = filters.categoryId;
    }

    if (filters?.color) {
      filter.color = filters.color;
    }

    if (filters?.size) {
      filter.size = filters.size;
    }

    const available = parseBoolean(filters?.available);
    if (available !== undefined) {
      filter.isAvailable = available;
    }

    return await dressRepository.findAll(filter, skip, limit, true);
  }

  async update(id: string, data: UpdateDressDTO): Promise<IDress> {
    // Validate branch if provided
    if (data.branch) {
      const branchExists = await branchRepository.exists(data.branch);
      if (!branchExists) {
        throw new ValidationError('Invalid branch ID');
      }
    }

    // Validate category if provided
    if (data.category) {
      const categoryExists = await categoryRepository.exists(data.category);
      if (!categoryExists) {
        throw new ValidationError('Invalid category ID');
      }
    }

    const dress = await dressRepository.update(id, data);
    if (!dress) {
      throw new NotFoundError('Dress');
    }
    return dress;
  }

  async delete(id: string): Promise<void> {
    const dress = await dressRepository.delete(id);
    if (!dress) {
      throw new NotFoundError('Dress');
    }
  }

  async findRelated(id: string): Promise<IDress[]> {
    return await dressRepository.findRelated(id);
  }
}

export const dressService = new DressService();

