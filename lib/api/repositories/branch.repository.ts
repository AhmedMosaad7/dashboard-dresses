/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { BranchModel } from "@/models";
import type { PaginationOptions } from "@/types/api.type";

class BranchRepository extends BaseRepository<any> {
  constructor() {
    super(BranchModel);
  }

  async findActive(options: PaginationOptions = { page: 1, limit: 10 }) {
    return await this.findAll({ isActive: true }, options);
  }

  async searchBranches(
    searchTerm: string,
    options: PaginationOptions = { page: 1, limit: 10 }
  ) {
    const filter: FilterQuery<any> = {
      $or: [
        { name: { $regex: searchTerm, $options: "i" } },
        { address: { $regex: searchTerm, $options: "i" } },
      ],
    };

    return await this.findAll(filter, options);
  }
}

export const branchRepository = new BranchRepository();
