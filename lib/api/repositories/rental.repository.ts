/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { RentalModel } from "@/models";
import type { IRental } from "@/types";
import type { PaginationOptions } from "@/types/api.type";

class RentalRepository extends BaseRepository<any> {
  constructor() {
    super(RentalModel);
  }

  async findByIdWithPopulate(id: string): Promise<IRental | null> {
    return await super.findById(id, ["dress.branch", "customer"]);
  }

  async findAllWithPopulate(
    filter: FilterQuery<IRental>,
    options: PaginationOptions = { page: 1, limit: 10 }
  ) {
    return await super.findAll(filter, {
      ...options,
      populate: ["dress.branch", "customer"],
    });
  }

  async countByStatus(status: string, branchIds?: string[]): Promise<number> {
    const filter: FilterQuery<IRental> = { status };

    if (branchIds) {
      // For branch filtering, we need to populate to access dress.branch
      const result = await super.findAll(filter, {
        page: 1,
        limit: 10000,
        populate: ["dress"],
      });

      return result.data.filter((rental: any) => {
        const dress = rental.dress as any;
        return dress && branchIds.includes(dress.branch?.toString());
      }).length;
    }

    return await super.count(filter);
  }

  async findUpcomingReturns(
    daysAhead: number = 7,
    branchIds?: string[]
  ): Promise<IRental[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + daysAhead);

    const filter: FilterQuery<IRental> = {
      status: "active",
      endDate: { $gte: now, $lte: futureDate },
    };

    const result = await super.findAll(filter, {
      page: 1,
      limit: 1000,
      populate: ["dress.branch", "customer"],
      sort: "endDate",
      order: "asc",
    });

    if (branchIds) {
      return result.data.filter((rental: any) => {
        const dress = rental.dress as any;
        return dress && dress.branch && branchIds.includes(dress.branch._id?.toString());
      });
    }

    return result.data;
  }

  async calculateRevenue(filter: FilterQuery<IRental>): Promise<number> {
    // This requires aggregation, so we'll use the model directly
    const result = await this.model.aggregate([
      { $match: filter },
      { $group: { _id: null, total: { $sum: "$rentPrice" } } },
    ]);

    return result.length > 0 ? result[0].total : 0;
  }

  async findActiveRentalForDress(dressId: string): Promise<IRental | null> {
    return await super.findOne({
      dress: dressId,
      status: "active",
    });
  }

  async findCompletedByCustomerAndDress(
    customerId: string,
    dressId: string
  ): Promise<IRental | null> {
    return await super.findOne({
      customer: customerId,
      dress: dressId,
      status: "completed",
    });
  }

  async findByCustomer(customerId: string): Promise<IRental[]> {
    const result = await super.findAll(
      { customer: customerId },
      {
        page: 1,
        limit: 1000,
        sort: "createdAt",
        order: "desc",
        populate: ["dress"],
      }
    );
    return result.data;
  }
}

export const rentalRepository = new RentalRepository();
