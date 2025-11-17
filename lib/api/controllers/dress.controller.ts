import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { dressService } from "../services/dress.service";
import { DressFilters } from "@/types";
import { getAccessibleBranches } from "@/lib/permissions";

class DressController extends BaseController {
  private dressService = dressService;

  constructor() {
    super();
  }

  async getAll(request: NextRequest) {
    return this.handleRequest(async () => {
      const options = this.getPaginationParams(request);
      const { searchParams } = new URL(request.url);
      const searchTerm = searchParams.get("search");

      // Get filters
      const filters: DressFilters = {
        branchId: searchParams.get("branchId") || undefined,
        categoryId: searchParams.get("categoryId") || undefined,
        color: searchParams.get("color") || undefined,
        size: searchParams.get("size") || undefined,
        available: searchParams.get("available") || undefined,
      };

      // Get user from request (attached by auth middleware)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const user = (request as any).user;
      const branchIds = getAccessibleBranches(user);

      const skip = (options.page - 1) * options.limit;
      const result = await this.dressService.findAll(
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
        "Dresses retrieved successfully"
      );
    });
  }

  async getById(id: string) {
    return this.handleRequest(async () => {
      const dress = await this.dressService.findById(id);
      return this.success(dress);
    });
  }

  async create(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const dress = await this.dressService.create(body);
      return this.created(dress, "Dress created successfully");
    });
  }

  async update(id: string, request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const dress = await this.dressService.update(id, body);
      return this.success(dress, "Dress updated successfully");
    });
  }

  async delete(id: string) {
    return this.handleRequest(async () => {
      await this.dressService.delete(id);
      return this.success(null, "Dress deleted successfully");
    });
  }

  async getRelated(id: string) {
    return this.handleRequest(async () => {
      const dresses = await this.dressService.findRelated(id);
      return this.success(dresses, "Related dresses retrieved successfully");
    });
  }
}

export const dressController = new DressController();
