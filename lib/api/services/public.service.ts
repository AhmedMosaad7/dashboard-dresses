/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { dressRepository } from "../repositories/dress.repository";
import { categoryRepository } from "../repositories/category.repository";
import { branchRepository } from "../repositories/branch.repository";
import { discountRepository } from "../repositories/discount.repository";
import { reviewService } from "./review.service";
import { NotFoundError } from "../utils/errors";
import type { IDress, ICategory, IBranch } from "@/types";
import { FilterQuery } from "mongoose";
import { Currency } from "@/lib/utils";

interface PublicDressFilters {
  categoryId?: string;
  search?: string;
}

interface DiscountDisplayItem {
  _id: string;
  type: string;
  value: number;
  applyTo: string;
  targetName: string | null;
  endDate: Date;
  displayText: string;
}

class PublicService extends BaseService {
  constructor() {
    super();
  }

  /**
   * Get available dresses for public view
   */
  async getDresses(
    filters: PublicDressFilters,
    page: number = 1,
    limit: number = 12
  ): Promise<{ items: any[]; total: number }> {
    const filter: FilterQuery<IDress> = { isAvailable: true };

    if (filters.categoryId) {
      filter.categories = { $in: [filters.categoryId] };
    }

    if (filters.search) {
      const searchConditions = [
        { name: { $regex: filters.search, $options: "i" } },
        { description: { $regex: filters.search, $options: "i" } },
        { color: { $regex: filters.search, $options: "i" } },
      ];

      // Add code search if the search term is numeric
      const searchAsNumber = parseInt(filters.search, 10);
      if (!isNaN(searchAsNumber)) {
        (searchConditions as any[]).push({ code: searchAsNumber });
      }

      filter.$or = searchConditions;
    }

    const result = await dressRepository.findAllWithPopulate(filter, {
      page,
      limit,
      sort: "createdAt",
      order: "desc",
    });

    // Transform to remove sensitive fields
    const items = result.data.map((dress: any) => {
      const { costPrice, rentPrice, ...publicDress } = dress.toObject
        ? dress.toObject()
        : dress;
      return publicDress;
    });

    return { items, total: result.total };
  }

  /**
   * Get single dress by ID for public view
   */
  async getDressById(idOrCode: string): Promise<any> {
    const dress = await dressRepository.findByIdOrCodeWithPopulate(idOrCode);

    if (!dress || !dress.isAvailable) {
      throw new NotFoundError("Dress not found");
    }

    // Transform to remove sensitive fields
    const dressObj = (dress as any).toObject ? (dress as any).toObject() : dress;
    const { costPrice, rentPrice, ...publicDress } = dressObj;

    return publicDress;
  }

  /**
   * Get all categories for public view
   */
  async getCategories(): Promise<ICategory[]> {
    const result = await categoryRepository.findAll(
      {},
      { page: 1, limit: 100, sort: "name", order: "asc" }
    );
    return result.data;
  }

  /**
   * Get all branches for public view
   */
  async getBranches(): Promise<IBranch[]> {
    const result = await branchRepository.findAll(
      {},
      { page: 1, limit: 100, sort: "name", order: "asc" }
    );
    return result.data;
  }

  /**
   * Get active discounts for public display
   */
  async getActiveDiscounts(): Promise<DiscountDisplayItem[]> {
    const now = new Date();
    const activeDiscounts = await discountRepository.findActiveDiscounts(now);

    // Transform discounts for public display
    const displayDiscounts: DiscountDisplayItem[] = [];

    for (const discount of activeDiscounts) {
      let displayText = "";
      let targetName: string | null = null;

      const discountValue =
        discount.type === "percentage"
          ? `${discount.value}%`
          : `${discount.value} ${Currency()}`;

      if (discount.applyTo === "all") {
        displayText = `${discountValue} OFF on all dresses!`;
      } else if (discount.applyTo === "category" && discount.targetId) {
        const category = await categoryRepository.findById(
          discount.targetId?.toString()
        );
        targetName = category?.name || null;
        displayText = `${discountValue} OFF on ${targetName || "selected category"}!`;
      } else if (discount.applyTo === "branch" && discount.targetId) {
        const branch = await branchRepository.findById(
          discount.targetId?.toString()
        );
        targetName = branch?.name || null;
        displayText = `${discountValue} OFF on ${targetName || "selected branch"}!`;
      }

      displayDiscounts.push({
        _id: discount._id.toString(),
        type: discount.type,
        value: discount.value,
        applyTo: discount.applyTo,
        targetName,
        endDate: discount.endDate,
        displayText,
      });
    }

    return displayDiscounts;
  }

  /**
   * Get reviews for a dress (delegates to reviewService)
   */
  async getReviews(dressId: string) {
    return reviewService.getPublicReviews(dressId);
  }

  /**
   * Check if customer can review (delegates to reviewService)
   */
  async checkCanReview(phone: string, dressId: string) {
    return reviewService.checkCanReview(phone, dressId);
  }

  /**
   * Create review (delegates to reviewService)
   */
  async createReview(input: {
    dressId: string;
    phone: string;
    rating: number;
    comment: string;
  }) {
    return reviewService.createPublic(input);
  }
}

export const publicService = new PublicService();

