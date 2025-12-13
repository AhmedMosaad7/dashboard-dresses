/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { DressModel } from "@/models";
import type { IDress } from "@/types";
import type { PaginationOptions } from "@/types/api.type";

class DressRepository extends BaseRepository<any> {
  constructor() {
    super(DressModel);
  }

  async findByIdWithPopulate(id: string): Promise<IDress | null> {
    return await super.findById(id, ["categories", "branch", "relatedDresses"]);
  }

  async findAllWithPopulate(
    filter: FilterQuery<IDress>,
    options: PaginationOptions = { page: 1, limit: 10 }
  ) {
    return await super.findAll(filter, {
      ...options,
      populate: ["categories", "branch"],
    });
  }

  async findRelated(dressId: string): Promise<IDress[]> {
    const dress = await super.findById(dressId);
    if (!dress || !dress.relatedDresses || dress.relatedDresses.length === 0) {
      return [];
    }

    const result = await super.findAll(
      { _id: { $in: dress.relatedDresses } },
      { page: 1, limit: 100 }
    );

    return result.data;
  }

  async countByBranch(branchId: string, isAvailable?: boolean): Promise<number> {
    const filter: FilterQuery<IDress> = { branch: branchId };
    if (isAvailable !== undefined) {
      filter.isAvailable = isAvailable;
    }
    return await super.count(filter);
  }

  async findByCode(code: number, excludeId?: string): Promise<IDress | null> {
    const filter: FilterQuery<IDress> = { code };
    if (excludeId) {
      filter._id = { $ne: excludeId } as any;
    }
    return await super.findOne(filter);
  }
}

export const dressRepository = new DressRepository();
