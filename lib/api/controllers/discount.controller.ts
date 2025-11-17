import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { discountService } from "../services/discount.service";

class DiscountController extends BaseController {
  private discountService = discountService;

  constructor() {
    super();
  }

  async getAll(request: NextRequest) {
    return this.handleRequest(async () => {
      const options = this.getPaginationParams(request);
      const { searchParams } = new URL(request.url);
      const searchTerm = searchParams.get("search");
      const active = searchParams.get("active") || undefined;
      const branchId = searchParams.get("branchId") || undefined;
      const categoryId = searchParams.get("categoryId") || undefined;

      const skip = (options.page - 1) * options.limit;
      const result = await this.discountService.findAll(
        searchTerm || undefined,
        active,
        branchId,
        categoryId,
        skip,
        options.limit
      );

      return this.paginated(
        result.items,
        result.total,
        options.page || 1,
        options.limit || 10,
        "Discounts retrieved successfully"
      );
    });
  }

  async getById(id: string) {
    return this.handleRequest(async () => {
      const discount = await this.discountService.findById(id);
      return this.success(discount);
    });
  }

  async create(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const discount = await this.discountService.create(body);
      return this.created(discount, "Discount created successfully");
    });
  }

  async update(id: string, request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const discount = await this.discountService.update(id, body);
      return this.success(discount, "Discount updated successfully");
    });
  }

  async delete(id: string) {
    return this.handleRequest(async () => {
      await this.discountService.delete(id);
      return this.success(null, "Discount deleted successfully");
    });
  }

  async calculateDiscount(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const { dressId, originalPrice } = body;
      
      const result = await this.discountService.calculateDiscount(
        dressId,
        originalPrice
      );
      
      return this.success(result, "Discount calculated successfully");
    });
  }
}

export const discountController = new DiscountController();
