import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { branchService } from "../services/branch.service";
import { getAccessibleBranches } from "@/lib/permissions";

class BranchController extends BaseController {
  private branchService = branchService;

  constructor() {
    super();
  }

  async getAll(request: NextRequest) {
    return this.handleRequest(async () => {
      const options = this.getPaginationParams(request);
      const { searchParams } = new URL(request.url);
      const searchTerm = searchParams.get("search");
      
      // Get user from request (attached by auth middleware)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const user = (request as any).user;
      const branchIds = getAccessibleBranches(user);

      let result;
      if (searchTerm) {
        result = await this.branchService.searchBranches(searchTerm, options);
      } else {
        const skip = (options.page - 1) * options.limit;
        const resultWithItems = await this.branchService.findAll(
          undefined,
          skip,
          options.limit,
          branchIds
        );
        result = {
          data: resultWithItems.items,
          total: resultWithItems.total,
        };
      }

      return this.paginated(
        result.data,
        result.total,
        options.page || 1,
        options.limit || 10,
        "Branches retrieved successfully"
      );
    });
  }

  async getById(id: string) {
    return this.handleRequest(async () => {
      const branch = await this.branchService.findById(id);
      return this.success(branch);
    });
  }

  async create(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const branch = await this.branchService.create(body);
      return this.created(branch, "Branch created successfully");
    });
  }

  async update(id: string, request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const branch = await this.branchService.update(id, body);
      return this.success(branch, "Branch updated successfully");
    });
  }

  async delete(id: string) {
    return this.handleRequest(async () => {
      await this.branchService.delete(id);
      return this.success(null, "Branch deleted successfully");
    });
  }
}

export const branchController = new BranchController();
