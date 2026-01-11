import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { publicService } from "../services/public.service";

class PublicController extends BaseController {
  private publicService = publicService;

  constructor() {
    super();
  }

  /**
   * Get all available dresses (public)
   */
  async getDresses(request: NextRequest) {
    return this.handleRequest(async () => {
      const { searchParams } = new URL(request.url);
      const page = parseInt(searchParams.get("page") || "1");
      const limit = parseInt(searchParams.get("limit") || "12");
      const categoryId = searchParams.get("categoryId") || undefined;
      const search = searchParams.get("search") || undefined;

      const result = await this.publicService.getDresses(
        { categoryId, search },
        page,
        limit
      );

      return this.paginated(result.items, result.total, page, limit);
    });
  }

  /**
   * Get single dress by ID (public)
   */
  async getDressById(idOrCode: string) {
    return this.handleRequest(async () => {
      const dress = await this.publicService.getDressById(idOrCode);
      return this.success(dress);
    });
  }

  /**
   * Get all categories (public)
   */
  async getCategories() {
    return this.handleRequest(async () => {
      const categories = await this.publicService.getCategories();
      return this.success(categories);
    });
  }

  /**
   * Get all branches (public)
   */
  async getBranches() {
    return this.handleRequest(async () => {
      const branches = await this.publicService.getBranches();
      return this.success(branches);
    });
  }

  /**
   * Get active discounts (public)
   */
  async getDiscounts() {
    return this.handleRequest(async () => {
      const discounts = await this.publicService.getActiveDiscounts();
      return this.success(discounts);
    });
  }

  /**
   * Get reviews for a dress (public)
   */
  async getReviews(request: NextRequest) {
    return this.handleRequest(async () => {
      const { searchParams } = new URL(request.url);
      const dressId = searchParams.get("dressId");

      if (!dressId) {
        return this.error("Dress ID is required", 400);
      }

      const reviewsData = await this.publicService.getReviews(dressId);
      return this.success(reviewsData);
    });
  }

  /**
   * Check if customer can review (public)
   */
  async checkCanReview(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const { dressId, phone } = body;

      if (!dressId || !phone) {
        return this.error("Dress ID and phone are required", 400);
      }

      const result = await this.publicService.checkCanReview(phone, dressId);
      return this.success(result);
    });
  }

  /**
   * Submit a review (public)
   */
  async createReview(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const review = await this.publicService.createReview(body);
      return this.created(
        review,
        "Thank you for your review! It will be visible after approval."
      );
    });
  }
}

export const publicController = new PublicController();

