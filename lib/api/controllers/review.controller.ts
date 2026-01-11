import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { reviewService } from "../services/review.service";

class ReviewController extends BaseController {
  private reviewService = reviewService;

  constructor() {
    super();
  }

  /**
   * Get all reviews (admin)
   */
  async getAll(request: NextRequest) {
    return this.handleRequest(async () => {
      const options = this.getPaginationParams(request);
      const { searchParams } = new URL(request.url);
      
      const filters = {
        status: searchParams.get("status") as "active" | "pending" | "all" | undefined,
        dressId: searchParams.get("dressId") || undefined,
      };

      const skip = (options.page - 1) * options.limit;
      const result = await this.reviewService.findAll(filters, skip, options.limit);

      return this.paginated(
        result.items,
        result.total,
        options.page,
        options.limit,
        "Reviews retrieved successfully"
      );
    });
  }

  /**
   * Get review by ID (admin)
   */
  async getById(id: string) {
    return this.handleRequest(async () => {
      const review = await this.reviewService.findById(id);
      return this.success(review, "Review retrieved successfully");
    });
  }

  /**
   * Update review (admin)
   */
  async update(id: string, request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const review = await this.reviewService.update(id, body);
      return this.success(review, "Review updated successfully");
    });
  }

  /**
   * Activate review (admin)
   */
  async activate(id: string) {
    return this.handleRequest(async () => {
      const review = await this.reviewService.activate(id);
      return this.success(review, "Review activated successfully");
    });
  }

  /**
   * Deactivate review (admin)
   */
  async deactivate(id: string) {
    return this.handleRequest(async () => {
      const review = await this.reviewService.deactivate(id);
      return this.success(review, "Review deactivated successfully");
    });
  }

  /**
   * Delete review (admin)
   */
  async delete(id: string) {
    return this.handleRequest(async () => {
      await this.reviewService.delete(id);
      return this.success(null, "Review deleted successfully");
    });
  }

  /**
   * Get pending reviews count (admin)
   */
  async getPendingCount() {
    return this.handleRequest(async () => {
      const count = await this.reviewService.getPendingCount();
      return this.success({ count }, "Pending reviews count retrieved");
    });
  }
}

export const reviewController = new ReviewController();

