/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { ReviewModel } from "@/models";
import type { PaginationOptions } from "@/types/api.type";
import { IReview } from "@/types/review.type";

class ReviewRepository extends BaseRepository<any> {
  constructor() {
    super(ReviewModel);
  }

  async findByIdWithPopulate(id: string): Promise<IReview | null> {
    return await super.findById(id, ["dress", "customer", "rental"]);
  }

  async findAllWithPopulate(
    filter: FilterQuery<IReview>,
    options: PaginationOptions = { page: 1, limit: 10 }
  ) {
    return await super.findAll(filter, {
      ...options,
      populate: ["dress", "customer", "rental"],
    });
  }

  async findByDress(dressId: string, activeOnly: boolean = true): Promise<IReview[]> {
    const filter: FilterQuery<IReview> = { dress: dressId };
    if (activeOnly) {
      filter.isActive = true;
    }
    
    const result = await super.findAll(filter, {
      page: 1,
      limit: 100,
      sort: "createdAt",
      order: "desc",
      populate: ["customer"],
    });
    
    return result.data;
  }

  async findByCustomer(customerId: string): Promise<IReview[]> {
    const filter: FilterQuery<IReview> = { customer: customerId };
    
    const result = await super.findAll(filter, {
      page: 1,
      limit: 100,
      sort: "createdAt",
      order: "desc",
      populate: ["dress"],
    });
    
    return result.data;
  }

  async findByCustomerAndDress(customerId: string, dressId: string): Promise<IReview | null> {
    return await super.findOne({ customer: customerId, dress: dressId });
  }

  async getAverageRating(dressId: string): Promise<number> {
    const reviews = await this.findByDress(dressId, true);
    if (reviews.length === 0) return 0;
    
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }

  async countByDress(dressId: string, activeOnly: boolean = true): Promise<number> {
    const filter: FilterQuery<IReview> = { dress: dressId };
    if (activeOnly) {
      filter.isActive = true;
    }
    return await super.count(filter);
  }

  async countPending(): Promise<number> {
    return await super.count({ isActive: false });
  }

  async activate(id: string): Promise<IReview | null> {
    return await super.update(id, { isActive: true });
  }

  async deactivate(id: string): Promise<IReview | null> {
    return await super.update(id, { isActive: false });
  }
}

export const reviewRepository = new ReviewRepository();

