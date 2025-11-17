/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { branchRepository } from "../repositories/branch.repository";
import { NotFoundError } from "../utils/errors";
import {
  createBranchSchema,
  updateBranchSchema,
} from "../validations/branch.validator";
import type { PaginationOptions } from "@/types/api.type";
import { buildSearchFilter } from "../utils/query";
import { FilterQuery } from "mongoose";
import { IBranch } from "@/types";

class BranchService extends BaseService {
  private branchRepository = branchRepository;

  constructor() {
    super();
  }

  async create(branchData: any) {
    const data = this.validate(createBranchSchema, branchData);
    return await this.branchRepository.create(data);
  }

  async findById(id: string) {
    const branch = await this.branchRepository.findById(id);
    if (!branch) {
      throw new NotFoundError("Branch not found");
    }
    return branch;
  }

  async findAll(
    search?: string,
    skip: number = 0,
    limit: number = 10,
    branchIds?: string[] | null
  ): Promise<{ items: IBranch[]; total: number }> {
    const filter: FilterQuery<IBranch> = {
      ...buildSearchFilter<IBranch>(["name", "address"], search),
    };

    // If branchIds is provided (not null), filter by those branches
    if (branchIds && branchIds.length > 0) {
      filter._id = { $in: branchIds };
    }

    const page = limit > 0 ? Math.floor(skip / limit) + 1 : 1;
    const result = await this.branchRepository.findAll(filter, {
      page,
      limit,
      sort: "createdAt",
      order: "desc",
    });

    return { items: result.data, total: result.total };
  }

  async update(id: string, branchData: any) {
    const data = this.validate(updateBranchSchema, branchData);

    const branch = await this.branchRepository.update(id, data as any);
    if (!branch) {
      throw new NotFoundError("Branch not found");
    }
    return branch;
  }

  async delete(id: string) {
    const deleted = await this.branchRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Branch not found");
    }
    return { message: "Branch deleted successfully" };
  }

  async findActive(options: PaginationOptions) {
    return await this.branchRepository.findActive(options);
  }

  async searchBranches(searchTerm: string, options: PaginationOptions) {
    return await this.branchRepository.searchBranches(searchTerm, options);
  }
}

export const branchService = new BranchService();
