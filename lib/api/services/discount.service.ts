import { FilterQuery } from 'mongoose';
import { discountRepository } from '../repositories/discount.repository';
import { dressRepository } from '../repositories/dress.repository';
import { NotFoundError } from '../utils/errors';
import { IDiscount, CreateDiscountDTO, UpdateDiscountDTO, CalculatedDiscountResult } from '@/types';
import { parseBoolean } from '../utils/query';
import { DISCOUNT_TYPE, DISCOUNT_APPLY_TO } from '@/lib/constants';
import { Dress } from '@/models';

export class DiscountService {
  async create(data: CreateDiscountDTO): Promise<IDiscount> {
    const created = await discountRepository.create(data);
    await this.recomputeEffectivePricesForScope(created.applyTo, created.targetId);
    return created;
  }

  async findById(id: string): Promise<IDiscount> {
    const discount = await discountRepository.findById(id);
    if (!discount) {
      throw new NotFoundError('Discount');
    }
    return discount;
  }

  async findAll(
    search?: string,
    active?: string,
    branchId?: string,
    categoryId?: string,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: IDiscount[]; total: number }> {
    const filter: FilterQuery<IDiscount> = {};

    const isActive = parseBoolean(active);
    if (isActive !== undefined) {
      filter.isActive = isActive;
      if (isActive) {
        const now = new Date();
        filter.startDate = { $lte: now };
        filter.endDate = { $gte: now };
      }
    }

    if (branchId) {
      filter.$or = [
        { applyTo: DISCOUNT_APPLY_TO.ALL },
        { applyTo: DISCOUNT_APPLY_TO.BRANCH, targetId: branchId },
      ];
    }

    if (categoryId) {
      filter.$or = [
        { applyTo: DISCOUNT_APPLY_TO.ALL },
        { applyTo: DISCOUNT_APPLY_TO.CATEGORY, targetId: categoryId },
      ];
    }

    return await discountRepository.findAll(filter, skip, limit);
  }

  async update(id: string, data: UpdateDiscountDTO): Promise<IDiscount> {
    const discount = await discountRepository.update(id, data);
    if (!discount) {
      throw new NotFoundError('Discount');
    }
    await this.recomputeEffectivePricesForScope(discount.applyTo, discount.targetId);
    return discount;
  }

  async delete(id: string): Promise<void> {
    const discount = await discountRepository.delete(id);
    if (!discount) {
      throw new NotFoundError('Discount');
    }
    await this.recomputeEffectivePricesForScope(discount.applyTo, discount.targetId);
  }

  async calculateDiscount(dressId: string, originalPrice: number): Promise<CalculatedDiscountResult> {
    const dress = await dressRepository.findById(dressId);
    if (!dress) {
      throw new NotFoundError('Dress');
    }

    const now = new Date();
    const applicableDiscounts: IDiscount[] = [];

    // Find all discounts
    const allDiscounts = await discountRepository.findActiveDiscounts(now);

    // Filter applicable discounts
    for (const discount of allDiscounts) {
      if (discount.applyTo === DISCOUNT_APPLY_TO.ALL) {
        applicableDiscounts.push(discount);
      } else if (discount.applyTo === DISCOUNT_APPLY_TO.BRANCH && discount.targetId?.toString() === dress.branch.toString()) {
        applicableDiscounts.push(discount);
      } else if (discount.applyTo === DISCOUNT_APPLY_TO.CATEGORY && discount.targetId?.toString() === dress.category.toString()) {
        applicableDiscounts.push(discount);
      }
    }

    if (applicableDiscounts.length === 0) {
      return {
        originalPrice,
        discountApplied: false,
        discountAmount: 0,
        finalPrice: originalPrice,
      };
    }

    // Find the best discount (highest discount amount)
    let bestDiscount = applicableDiscounts[0];
    let maxDiscountAmount = this.calculateDiscountAmount(originalPrice, bestDiscount);

    for (const discount of applicableDiscounts) {
      const discountAmount = this.calculateDiscountAmount(originalPrice, discount);
      if (discountAmount > maxDiscountAmount) {
        maxDiscountAmount = discountAmount;
        bestDiscount = discount;
      }
    }

    const finalPrice = Math.max(0, originalPrice - maxDiscountAmount);

    return {
      originalPrice,
      discountApplied: true,
      discountAmount: maxDiscountAmount,
      finalPrice,
      discount: bestDiscount,
    };
  }

  private calculateDiscountAmount(price: number, discount: IDiscount): number {
    if (discount.type === DISCOUNT_TYPE.FIXED) {
      return Math.min(discount.value, price);
    } else {
      return (price * discount.value) / 100;
    }
  }

  // Recompute effectiveRentalPrice for dresses impacted by a discount scope
  private async recomputeEffectivePricesForScope(applyTo: string, targetId?: string): Promise<void> {
    const filter: Record<string, unknown> = {};
    if (applyTo === DISCOUNT_APPLY_TO.ALL) {
      // all dresses
    } else if (applyTo === DISCOUNT_APPLY_TO.BRANCH && targetId) {
      filter.branch = targetId;
    } else if (applyTo === DISCOUNT_APPLY_TO.CATEGORY && targetId) {
      filter.category = targetId;
    }

    const dresses = await Dress.find(filter).select('_id rentalPrice').lean<{ _id: unknown; rentalPrice: number }[]>();
    if (!dresses || dresses.length === 0) return;

    // Recompute each; to avoid per-doc multiple queries, we can reuse calculateDiscount
    const bulkOps: Array<{ updateOne: { filter: Record<string, unknown>; update: Record<string, unknown> } }> = [];
    for (const d of dresses) {
      const result = await this.calculateDiscount(String(d._id), d.rentalPrice);
      const effective = result.discountApplied ? result.finalPrice : d.rentalPrice;
      bulkOps.push({
        updateOne: {
          filter: { _id: d._id as unknown },
          update: { $set: { effectiveRentalPrice: effective } },
        },
      });
    }

    if (bulkOps.length > 0) {
      await Dress.bulkWrite(bulkOps);
    }
  }
}

export const discountService = new DiscountService();

