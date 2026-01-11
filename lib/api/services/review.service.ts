/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { reviewRepository } from "../repositories/review.repository";
import { customerRepository } from "../repositories/customer.repository";
import { dressRepository } from "../repositories/dress.repository";
import { rentalRepository } from "../repositories/rental.repository";
import { NotFoundError, ValidationError, AuthorizationError } from "../utils/errors";
import { createReviewSchema, updateReviewSchema } from "../validations/review.validator";
import { IReview  , UpdateReviewDTO, PublicReviewDTO, CreateReviewDTO} from "@/types/review.type";
import { FilterQuery } from "mongoose";

interface ReviewFilters {
  status?: "active" | "pending" | "all";
  dressId?: string;
}

class ReviewService extends BaseService {
  private reviewRepository = reviewRepository;

  constructor() {
    super();
  }

  /**
   * Create a new review (public endpoint)
   */
  async createPublic(input: CreateReviewDTO): Promise<IReview> {
    const data = this.validate(createReviewSchema, input);

    // Find customer by phone
    const customer = await customerRepository.findByPhone(data.phone.trim());
    if (!customer) {
      throw new NotFoundError(
        "Phone number not found in our system. You need to be a customer to submit a review."
      );
    }

    // Check if dress exists
    const dress = await dressRepository.findById(data.dressId);
    if (!dress) {
      throw new NotFoundError("Dress not found");
    }

    // Check if customer has rented this dress before (completed rental)
    const rental = await rentalRepository.findCompletedByCustomerAndDress(
      customer._id.toString(),
      data.dressId
    );

    if (!rental) {
      throw new AuthorizationError(
        "You can only review dresses that you have rented before."
      );
    }

    // Check if customer already reviewed this dress
    const existingReview = await this.reviewRepository.findByCustomerAndDress(
      customer._id.toString(),
      data.dressId
    );

    if (existingReview) {
      throw new ValidationError("You have already submitted a review for this dress.", [
        { path: "dressId", message: "Review already exists" },
      ]);
    }

    // Create the review (inactive by default, needs admin approval)
    const review = await this.reviewRepository.create({
      dress: data.dressId,
      customer: customer._id.toString(),
      rental: rental._id.toString(),
      rating: data.rating,
      comment: data.comment,
      isActive: false,
    });

    return review;
  }

  /**
   * Check if customer can review a dress
   */
  async checkCanReview(
    phone: string,
    dressId: string
  ): Promise<{ canReview: boolean; customerName: string; message?: string }> {
    // Find customer by phone
    const customer = await customerRepository.findByPhone(phone.trim());
    if (!customer) {
      return {
        canReview: false,
        customerName: "",
        message: "Phone number not found in our system.",
      };
    }

    // Check if customer has rented this dress before (completed rental)
    const rental = await rentalRepository.findCompletedByCustomerAndDress(
      customer._id.toString(),
      dressId
    );

    if (!rental) {
      return {
        canReview: false,
        customerName: customer.name,
        message: "You can only review dresses that you have rented before.",
      };
    }

    // Check if customer already reviewed this dress
    const existingReview = await this.reviewRepository.findByCustomerAndDress(
      customer._id.toString(),
      dressId
    );

    if (existingReview) {
      return {
        canReview: false,
        customerName: customer.name,
        message: "You have already submitted a review for this dress.",
      };
    }

    return {
      canReview: true,
      customerName: customer.name,
    };
  }

  /**
   * Get public reviews for a dress (only active reviews)
   */
  async getPublicReviews(dressId: string): Promise<{
    reviews: PublicReviewDTO[];
    averageRating: number;
    totalReviews: number;
  }> {
    const reviews = await this.reviewRepository.findByDress(dressId, true);

    // Transform to public format
    const publicReviews: PublicReviewDTO[] = reviews.map((review: any) => ({
      _id: review._id,
      customerName: review.customer?.name || "Anonymous",
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    }));

    const averageRating = await this.reviewRepository.getAverageRating(dressId);

    return {
      reviews: publicReviews,
      averageRating,
      totalReviews: reviews.length,
    };
  }

  /**
   * Get all reviews (admin)
   */
  async findAll(
    filters?: ReviewFilters,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: IReview[]; total: number }> {
    const filter: FilterQuery<IReview> = {};

    if (filters?.status === "active") {
      filter.isActive = true;
    } else if (filters?.status === "pending") {
      filter.isActive = false;
    }

    if (filters?.dressId) {
      filter.dress = filters.dressId;
    }

    const page = limit > 0 ? Math.floor(skip / limit) + 1 : 1;

    const result = await this.reviewRepository.findAllWithPopulate(filter, {
      page,
      limit,
      sort: "createdAt",
      order: "desc",
    });

    return { items: result.data, total: result.total };
  }

  /**
   * Get review by ID
   */
  async findById(id: string): Promise<IReview> {
    const review = await this.reviewRepository.findByIdWithPopulate(id);
    if (!review) {
      throw new NotFoundError("Review not found");
    }
    return review;
  }

  /**
   * Update review (admin)
   */
  async update(id: string, input: UpdateReviewDTO): Promise<IReview> {
    const data = this.validate(updateReviewSchema, input);

    const existingReview = await this.reviewRepository.findById(id);
    if (!existingReview) {
      throw new NotFoundError("Review not found");
    }

    const review = await this.reviewRepository.update(id, data);
    if (!review) {
      throw new NotFoundError("Review not found");
    }

    return review;
  }

  /**
   * Activate a review (admin)
   */
  async activate(id: string): Promise<IReview> {
    const review = await this.reviewRepository.activate(id);
    if (!review) {
      throw new NotFoundError("Review not found");
    }
    return review;
  }

  /**
   * Deactivate a review (admin)
   */
  async deactivate(id: string): Promise<IReview> {
    const review = await this.reviewRepository.deactivate(id);
    if (!review) {
      throw new NotFoundError("Review not found");
    }
    return review;
  }

  /**
   * Delete review (admin)
   */
  async delete(id: string): Promise<{ message: string }> {
    const deleted = await this.reviewRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Review not found");
    }
    return { message: "Review deleted successfully" };
  }

  /**
   * Get pending reviews count
   */
  async getPendingCount(): Promise<number> {
    return await this.reviewRepository.countPending();
  }
}

export const reviewService = new ReviewService();

