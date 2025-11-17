import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { rentalService } from "../services/rental.service";
import { RentalFilters } from "@/types";
import { getAccessibleBranches } from "@/lib/permissions";

class RentalController extends BaseController {
  private rentalService = rentalService;

  constructor() {
    super();
  }

  async getAll(request: NextRequest) {
    return this.handleRequest(async () => {
      const options = this.getPaginationParams(request);
      const { searchParams } = new URL(request.url);
      const searchTerm = searchParams.get("search");

      // Get filters
      const filters: RentalFilters = {
        status: searchParams.get("status") || undefined,
        customerId: searchParams.get("customerId") || undefined,
        dressId: searchParams.get("dressId") || undefined,
        dateFrom: searchParams.get("dateFrom") || undefined,
        dateTo: searchParams.get("dateTo") || undefined,
      };

      // Get user from request (attached by auth middleware)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const user = (request as any).user;
      const branchIds = getAccessibleBranches(user);

      const skip = (options.page - 1) * options.limit;
      const result = await this.rentalService.findAll(
        searchTerm || undefined,
        filters,
        skip,
        options.limit,
        branchIds
      );

      return this.paginated(
        result.items,
        result.total,
        options.page || 1,
        options.limit || 10,
        "Rentals retrieved successfully"
      );
    });
  }

  async getById(id: string) {
    return this.handleRequest(async () => {
      const rental = await this.rentalService.findById(id);
      return this.success(rental);
    });
  }

  async create(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const rental = await this.rentalService.create(body);
      return this.created(rental, "Rental created successfully");
    });
  }

  async update(id: string, request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const rental = await this.rentalService.update(id, body);
      return this.success(rental, "Rental updated successfully");
    });
  }

  async acceptRental(id: string) {
    return this.handleRequest(async () => {
      const rental = await this.rentalService.acceptRental(id);
      return this.success(rental, "Rental accepted successfully");
    });
  }

  async delete(id: string) {
    return this.handleRequest(async () => {
      await this.rentalService.delete(id);
      return this.success(null, "Rental deleted successfully");
    });
  }
}

export const rentalController = new RentalController();
