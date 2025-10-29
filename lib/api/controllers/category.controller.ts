import { categoryService } from '../services/category.service';
import { z } from 'zod';

const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').trim(),
  description: z.string().trim().optional(),
});

const updateCategorySchema = z.object({
  name: z.string().min(1, 'Category name cannot be empty').trim().optional(),
  description: z.string().trim().optional(),
});

export class CategoryController {
  async create(data: unknown) {
    const validatedData = createCategorySchema.parse(data);
    return await categoryService.create(validatedData);
  }

  async findById(id: string) {
    return await categoryService.findById(id);
  }

  async findAll(search?: string, skip?: number, limit?: number) {
    return await categoryService.findAll(search, skip, limit);
  }

  async update(id: string, data: unknown) {
    const validatedData = updateCategorySchema.parse(data);
    return await categoryService.update(id, validatedData);
  }

  async delete(id: string) {
    await categoryService.delete(id);
    return { message: 'Category deleted successfully' };
  }
}

export const categoryController = new CategoryController();

