/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { rentalRepository } from "../repositories/rental.repository";
import { dressRepository } from "../repositories/dress.repository";
import { customerRepository } from "../repositories/customer.repository";
import { discountService } from "./discount.service";
import { NotFoundError, ValidationError } from "../utils/errors";
import {
  createRentalSchema,
  updateRentalSchema,
} from "../validations/rental.validator";
import type { IRental, RentalFilters } from "@/types";
import { parseDate } from "../utils/query";
import { RENTAL_STATUS } from "@/lib/constants";
import { FilterQuery } from "mongoose";

class RentalService extends BaseService {
  private rentalRepository = rentalRepository;

  constructor() {
    super();
  }

  async create(rentalData: any) {
    const data = this.validate(createRentalSchema, rentalData);

    // Validate dress exists
    const dress = await dressRepository.findById(data.dress);
    if (!dress) {
      throw new NotFoundError("Dress not found");
    }

    // Check if dress is available
    if (!dress.isAvailable) {
      throw new ValidationError("This dress is not available for rental", [
        {
          path: "dress",
          message: "This dress is currently unavailable",
        },
      ]);
    }

    // Check if dress has active rental (not pending - allow multiple pending rentals)
    const activeRental = await this.rentalRepository.findActiveRentalForDress(data.dress);
    if (activeRental) {
      throw new ValidationError("This dress is currently rented", [
        {
          path: "dress",
          message: "This dress has an active rental",
        },
      ]);
    }

    // Validate customer exists
    const customer = await customerRepository.findById(data.customer);
    if (!customer) {
      throw new NotFoundError("Customer not found");
    }

    // Automatically apply discount to rentPrice
    const originalPrice = data.rentPrice || dress.rentalPrice;
    const discountResult = await discountService.calculateDiscount(
      data.dress,
      originalPrice
    );

    // Use discounted price if discount was applied, otherwise use original
    const finalRentPrice = discountResult.discountApplied
      ? discountResult.finalPrice
      : originalPrice;

    // Create rental with discounted price
    const rentalDataWithPrice = {
      ...data,
      rentPrice: finalRentPrice,
    };

    const rental = await this.rentalRepository.create(rentalDataWithPrice);

    // Don't mark dress as unavailable yet - it's pending
    // Dress will be marked unavailable when rental is accepted

    return (await this.rentalRepository.findByIdWithPopulate(rental._id)) as IRental;
  }

  async findById(id: string) {
    const rental = await this.rentalRepository.findByIdWithPopulate(id);
    if (!rental) {
      throw new NotFoundError("Rental not found");
    }
    return rental;
  }

  async findAll(
    search?: string,
    filters?: RentalFilters,
    skip: number = 0,
    limit: number = 10,
    branchIds?: string[] | null
  ): Promise<{ items: IRental[]; total: number }> {
    const filter: FilterQuery<IRental> = {};

    // Status filter
    if (filters?.status) {
      filter.status = filters.status;
    }

    // Customer filter
    if (filters?.customerId) {
      filter.customer = filters.customerId;
    }

    // Dress filter
    if (filters?.dressId) {
      filter.dress = filters.dressId;
    }

    // Date range filters
    if (filters?.dateFrom) {
      const dateFrom = parseDate(filters.dateFrom);
      if (dateFrom) {
        filter.startDate = { $gte: dateFrom };
      }
    }

    if (filters?.dateTo) {
      const dateTo = parseDate(filters.dateTo);
      if (dateTo) {
        filter.endDate = { $lte: dateTo };
      }
    }

    // Get rentals
    const page = limit > 0 ? Math.floor(skip / limit) + 1 : 1;
    let result = await this.rentalRepository.findAllWithPopulate(filter, {
      page,
      limit,
      sort: "createdAt",
      order: "desc",
    });

    // Filter by branch if needed (after populating dress)
    if (branchIds && branchIds.length > 0) {
      const filteredItems = result.data.filter((rental) => {
        const dress = rental.dress as any;
        return (
          dress &&
          dress.branch &&
          branchIds.includes(dress.branch._id?.toString() || dress.branch.toString())
        );
      });

      // Recalculate total (this is approximate, ideally we'd filter in the database)
      result = { data: filteredItems, total: filteredItems.length };
    }

    return { items: result.data, total: result.total };
  }

  async acceptRental(id: string) {
    const rental = await this.rentalRepository.findById(id);
    if (!rental) {
      throw new NotFoundError("Rental not found");
    }

    if (rental.status !== RENTAL_STATUS.PENDING) {
      throw new ValidationError("Only pending rentals can be accepted", [
        {
          path: "status",
          message: "Rental must be in pending status to be accepted",
        },
      ]);
    }

    // Check if dress has another active rental
    const activeRental = await this.rentalRepository.findActiveRentalForDress(
      rental.dress.toString()
    );
    if (activeRental) {
      throw new ValidationError("This dress is currently rented", [
        {
          path: "dress",
          message: "This dress has an active rental",
        },
      ]);
    }

    // Mark dress as unavailable
    await dressRepository.update(rental.dress.toString(), { isAvailable: false });

    // Update rental status to active
    const updatedRental = await this.rentalRepository.update(id, {
      status: RENTAL_STATUS.ACTIVE,
    } as any);

    return updatedRental;
  }

  async update(id: string, rentalData: any) {
    const data = this.validate(updateRentalSchema, rentalData);

    const rental = await this.rentalRepository.findById(id);
    if (!rental) {
      throw new NotFoundError("Rental not found");
    }

    // If status is being changed to completed or cancelled, mark dress as available
    if (
      data.status &&
      (data.status === RENTAL_STATUS.COMPLETED || data.status === RENTAL_STATUS.CANCELLED) &&
      (rental.status === RENTAL_STATUS.ACTIVE || rental.status === RENTAL_STATUS.PENDING)
    ) {
      await dressRepository.update(rental.dress.toString(), { isAvailable: true });
    }

    const updatedRental = await this.rentalRepository.update(id, data as any);
    if (!updatedRental) {
      throw new NotFoundError("Rental not found");
    }
    return updatedRental;
  }

  async delete(id: string) {
    const rental = await this.rentalRepository.findById(id);
    if (!rental) {
      throw new NotFoundError("Rental not found");
    }

    // If rental was active, mark dress as available again
    if (rental.status === RENTAL_STATUS.ACTIVE || rental.status === RENTAL_STATUS.PENDING) {
      await dressRepository.update(rental.dress.toString(), { isAvailable: true });
    }

    await this.rentalRepository.delete(id);
    return { message: "Rental deleted successfully" };
  }
}

export const rentalService = new RentalService();
