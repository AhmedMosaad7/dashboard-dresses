import { FilterQuery } from 'mongoose';
import { categoryRepository } from '../repositories/category.repository';
import { NotFoundError } from '../utils/errors';
import { ICategory, CreateCategoryDTO, UpdateCategoryDTO } from '@/types';
import { buildSearchFilter } from '../utils/query';

export class CategoryService {
  async create(data: CreateCategoryDTO): Promise<ICategory> {
    return await categoryRepository.create(data);
  }

  async findById(id: string): Promise<ICategory> {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError('Category');
    }
    return category;
  }

  async findAll(
    search?: string,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: ICategory[]; total: number }> {
    const filter: FilterQuery<ICategory> = {
      ...buildSearchFilter<ICategory>(['name', 'description'], search),
    };

    return await categoryRepository.findAll(filter, skip, limit);
  }

  async update(id: string, data: UpdateCategoryDTO): Promise<ICategory> {
    const category = await categoryRepository.update(id, data);
    if (!category) {
      throw new NotFoundError('Category');
    }
    return category;
  }

  async delete(id: string): Promise<void> {
    const category = await categoryRepository.delete(id);
    if (!category) {
      throw new NotFoundError('Category');
    }
  }
}

export const categoryService = new CategoryService();

