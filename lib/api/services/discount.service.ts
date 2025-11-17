/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { discountRepository } from "../repositories/discount.repository";
import { dressRepository } from "../repositories/dress.repository";
import { NotFoundError } from "../utils/errors";
import {
  createDiscountSchema,
  updateDiscountSchema,
} from "../validations/discount.validator";
import type { PaginationOptions } from "@/types/api.type";
import { FilterQuery } from "mongoose";
import { IDiscount, CalculatedDiscountResult } from "@/types";
import { parseBoolean } from "../utils/query";
import { DISCOUNT_TYPE, DISCOUNT_APPLY_TO } from "@/lib/constants";
import { DressModel } from "@/models";

class DiscountService extends BaseService {
  private discountRepository = discountRepository;

  constructor() {
    super();
  }

  async create(discountData: any) {
    const data = this.validate(createDiscountSchema, discountData);
    const isActive = this.shouldBeActive(data.startDate, data.endDate);
    const created = await this.discountRepository.create({
      ...data,
      isActive,
    });
    await this.recomputeEffectivePricesForScope(created.applyTo, created.targetId);
    return created;
  }

  async findById(id: string) {
    const discount = await this.discountRepository.findById(id);
    if (!discount) {
      throw new NotFoundError("Discount not found");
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

    const page = limit > 0 ? Math.floor(skip / limit) + 1 : 1;
    const result = await this.discountRepository.findAll(filter, {
      page,
      limit,
      sort: "createdAt",
      order: "desc",
    });

    return { items: result.data, total: result.total };
  }

  async update(id: string, discountData: any) {
    const existing = await this.discountRepository.findById(id);
    if (!existing) {
      throw new NotFoundError("Discount not found");
    }

    const data = this.validate(updateDiscountSchema, discountData);
    const startDate = data.startDate ?? existing.startDate;
    const endDate = data.endDate ?? existing.endDate;
    const payload: Record<string, unknown> = { ...data };

    if (data.isActive === undefined) {
      payload.isActive = this.shouldBeActive(startDate, endDate);
    }

    const previousApplyTo = existing.applyTo;
    const previousTargetId = existing.targetId;

    const discount = await this.discountRepository.update(id, payload as any);
    if (!discount) {
      throw new NotFoundError("Discount not found");
    }

    // Recompute for the previous scope in case the discount moved or changed targets
    if (
      previousApplyTo !== discount.applyTo ||
      String(previousTargetId ?? "") !== String(discount.targetId ?? "")
    ) {
      await this.recomputeEffectivePricesForScope(previousApplyTo, previousTargetId);
    }

    await this.recomputeEffectivePricesForScope(discount.applyTo, discount.targetId);
    return discount;
  }

  async delete(id: string) {
    const discount = await this.discountRepository.delete(id);
    if (!discount) {
      throw new NotFoundError("Discount not found");
    }
    await this.recomputeEffectivePricesForScope(discount.applyTo, discount.targetId);
    return { message: "Discount deleted successfully" };
  }

  async calculateDiscount(
    dressId: string,
    originalPrice: number
  ): Promise<CalculatedDiscountResult> {
    const dress = await dressRepository.findById(dressId);
    if (!dress) {
      throw new NotFoundError("Dress not found");
    }

    const now = new Date();
    const applicableDiscounts: IDiscount[] = [];

    // Find all discounts
    const allDiscounts = await this.discountRepository.findActiveDiscounts(now);

    // Filter applicable discounts
    for (const discount of allDiscounts) {
      if (discount.applyTo === DISCOUNT_APPLY_TO.ALL) {
        applicableDiscounts.push(discount);
      } else if (
        discount.applyTo === DISCOUNT_APPLY_TO.BRANCH &&
        discount.targetId?.toString() === dress.branch.toString()
      ) {
        applicableDiscounts.push(discount);
      } else if (
        discount.applyTo === DISCOUNT_APPLY_TO.CATEGORY &&
        discount.targetId?.toString() === dress.category.toString()
      ) {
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

  private shouldBeActive(startDate: Date, endDate: Date): boolean {
    const now = new Date();
    return now >= startDate && now <= endDate;
  }

  // Recompute effectiveRentalPrice for dresses impacted by a discount scope
  private async recomputeEffectivePricesForScope(
    applyTo: string,
    targetId?: string
  ): Promise<void> {
    const filter: Record<string, unknown> = {};
    if (applyTo === DISCOUNT_APPLY_TO.ALL) {
      // all dresses
    } else if (applyTo === DISCOUNT_APPLY_TO.BRANCH && targetId) {
      filter.branch = targetId;
    } else if (applyTo === DISCOUNT_APPLY_TO.CATEGORY && targetId) {
      filter.category = targetId;
    }

    const dresses = await DressModel.find(filter)
      .select("_id rentalPrice")
      .lean<{ _id: unknown; rentalPrice: number }[]>();
    if (!dresses || dresses.length === 0) return;

    // Recompute each
    const bulkOps: Array<{
      updateOne: { filter: Record<string, unknown>; update: Record<string, unknown> };
    }> = [];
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
      await DressModel.bulkWrite(bulkOps);
    }
  }

  async findActive(options: PaginationOptions) {
    return await this.discountRepository.findActive(options);
  }
}

export const discountService = new DiscountService();
