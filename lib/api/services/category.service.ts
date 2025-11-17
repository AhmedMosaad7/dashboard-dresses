/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { categoryRepository } from "../repositories/category.repository";
import { NotFoundError, ValidationError } from "../utils/errors";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validations/category.validator";
import type { PaginationOptions } from "@/types/api.type";

class CategoryService extends BaseService {
  private categoryRepository = categoryRepository;

  constructor() {
    super();
  }

  async createCategory(categoryData: any) {
    const data = this.validate(createCategorySchema, categoryData);

    const category = await this.categoryRepository.create({
      ...data,
    } as any);
    return category;
  }

  async getCategory(id: string) {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError("Category not found");
    }
    return category;
  }

  async getCategories(options: PaginationOptions) {
    return await this.categoryRepository.findAll({}, options);
  }

  async updateCategory(id: string, categoryData: any) {
    const data = this.validate(updateCategorySchema, categoryData);

    const category = await this.categoryRepository.update(id, data as any);
    if (!category) {
      throw new NotFoundError("Category not found");
    }
    return category;
  }

  async deleteCategory(id: string) {
    const deleted = await this.categoryRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Category not found");
    }
    return { message: "Category deleted successfully" };
  }

  async searchCategories(searchTerm: string, options: PaginationOptions) {
    return await this.categoryRepository.searchCategories(searchTerm, options);
  }
}

export const categoryService = new CategoryService();
