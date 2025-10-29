import { FilterQuery } from 'mongoose';
import { Category } from '@/models';
import { ICategory, CreateCategoryDTO, UpdateCategoryDTO } from '@/types';

export class CategoryRepository {
  async create(data: CreateCategoryDTO): Promise<ICategory> {
    const category = new Category(data);
    return await category.save();
  }

  async findById(id: string): Promise<ICategory | null> {
    return await Category.findById(id).exec();
  }

  async findAll(
    filter: FilterQuery<ICategory>,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: ICategory[]; total: number }> {
    const [items, total] = await Promise.all([
      Category.find(filter).skip(skip).limit(limit).sort({ name: 1 }).exec(),
      Category.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async update(id: string, data: UpdateCategoryDTO): Promise<ICategory | null> {
    return await Category.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string): Promise<ICategory | null> {
    return await Category.findByIdAndDelete(id).exec();
  }

  async exists(id: string): Promise<boolean> {
    const count = await Category.countDocuments({ _id: id }).exec();
    return count > 0;
  }
}

export const categoryRepository = new CategoryRepository();

