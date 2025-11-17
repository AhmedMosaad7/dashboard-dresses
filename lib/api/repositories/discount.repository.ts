/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { DiscountModel } from "@/models";
import type { IDiscount } from "@/types";
import type { PaginationOptions } from "@/types/api.type";

class DiscountRepository extends BaseRepository<any> {
  constructor() {
    super(DiscountModel);
  }

  async findActiveDiscounts(now: Date = new Date()): Promise<IDiscount[]> {
    const result = await super.findAll(
      {
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
      },
      { page: 1, limit: 1000 }
    );

    return result.data;
  }

  async findApplicableDiscounts(
    applyTo: string,
    targetId?: string,
    now: Date = new Date()
  ): Promise<IDiscount[]> {
    const filter: FilterQuery<IDiscount> = {
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
      $or: [{ applyTo: "all" }, { applyTo, targetId }],
    };

    const result = await super.findAll(filter, { page: 1, limit: 1000 });
    return result.data;
  }

  async findActive(options: PaginationOptions = { page: 1, limit: 10 }) {
    const now = new Date();
    return await super.findAll(
      {
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
      },
      options
    );
  }
}

export const discountRepository = new DiscountRepository();
