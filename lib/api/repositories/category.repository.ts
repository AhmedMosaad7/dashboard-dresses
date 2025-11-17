/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { CategoryModel } from "@/models";
import type { PaginationOptions } from "@/types/api.type";

class CategoryRepository extends BaseRepository<any> {
  constructor() {
    super(CategoryModel);
  }

  async searchCategories(
    searchTerm: string,
    options: PaginationOptions = { page: 1, limit: 10 }
  ) {
    const filter: FilterQuery<any> = {
      name: { $regex: searchTerm, $options: "i" },
    };

    return await this.findAll(filter, options);
  }
}

export const categoryRepository = new CategoryRepository();
