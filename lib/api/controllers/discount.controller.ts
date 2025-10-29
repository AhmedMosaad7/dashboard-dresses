import { discountService } from '../services/discount.service';
import { createDiscountSchema, updateDiscountSchema, CreateDiscountInput, UpdateDiscountInput } from '../validations/discount.validator';

export class DiscountController {
  async create(data: unknown) {
    const validatedData = createDiscountSchema.parse(data) as CreateDiscountInput;
    return await discountService.create(validatedData);
  }

  async findById(id: string) {
    return await discountService.findById(id);
  }

  async findAll(
    search?: string,
    active?: string,
    branchId?: string,
    categoryId?: string,
    skip?: number,
    limit?: number
  ) {
    return await discountService.findAll(search, active, branchId, categoryId, skip, limit);
  }

  async update(id: string, data: unknown) {
    const validatedData = updateDiscountSchema.parse(data) as UpdateDiscountInput;
    return await discountService.update(id, validatedData);
  }

  async delete(id: string) {
    await discountService.delete(id);
    return { message: 'Discount deleted successfully' };
  }

  async calculateDiscount(dressId: string, originalPrice: number) {
    return await discountService.calculateDiscount(dressId, originalPrice);
  }
}

export const discountController = new DiscountController();

