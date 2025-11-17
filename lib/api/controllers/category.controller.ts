import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { categoryService } from "../services/category.service";

class CategoryController extends BaseController {
  private categoryService = categoryService;

  constructor() {
    super();
  }

  async getAll(request: NextRequest) {
    return this.handleRequest(async () => {
      const options = this.getPaginationParams(request);
      const { searchParams } = new URL(request.url);
      const searchTerm = searchParams.get("search");

      let result;
      if (searchTerm) {
        result = await this.categoryService.searchCategories(
          searchTerm,
          options
        );
      } else {
        result = await this.categoryService.getCategories(options);
      }

      return this.paginated(
        result.data,
        result.total,
        options.page || 1,
        options.limit || 10,
        "Categories retrieved successfully"
      );
    });
  }

  async getById(id: string) {
    return this.handleRequest(async () => {
      const category = await this.categoryService.getCategory(id);
      return this.success(category);
    });
  }

  async create(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const category = await this.categoryService.createCategory(body);
      return this.created(category, "Category created successfully");
    });
  }

  async update(id: string, request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const category = await this.categoryService.updateCategory(id, body);
      return this.success(category, "Category updated successfully");
    });
  }

  async delete(id: string) {
    return this.handleRequest(async () => {
      await this.categoryService.deleteCategory(id);
      return this.success(null, "Category deleted successfully");
    });
  }
}

export const categoryController = new CategoryController();
