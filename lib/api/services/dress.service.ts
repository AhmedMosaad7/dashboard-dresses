/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { dressRepository } from "../repositories/dress.repository";
import { branchRepository } from "../repositories/branch.repository";
import { categoryRepository } from "../repositories/category.repository";
import { NotFoundError, ValidationError } from "../utils/errors";
import {
  createDressSchema,
  updateDressSchema,
} from "../validations/dress.validator";
import type { IDress, DressFilters } from "@/types";
import { buildSearchFilter, parseBoolean } from "../utils/query";
import { FilterQuery } from "mongoose";

class DressService extends BaseService {
  private dressRepository = dressRepository;

  constructor() {
    super();
  }

  async create(dressInput: any) {
    const data = this.validate(createDressSchema, dressInput);

    // Convert code from string to number
    const code = typeof data.code === 'string' ? parseInt(data.code, 10) : data.code;
    if (isNaN(code)) {
      throw new ValidationError("Invalid dress code", [
        {
          path: "code",
          message: "Dress code must be a valid number",
        },
      ]);
    }

    // Check if code already exists
    const existingDress = await this.dressRepository.findByCode(code);
    if (existingDress) {
      throw new ValidationError("Dress code already exists", [
        {
          path: "code",
          message: "A dress with this code already exists. Please use a different code.",
        },
      ]);
    }

    // Validate branch exists
    const branch = await branchRepository.findById(data.branch);
    if (!branch) {
      throw new ValidationError("Invalid branch ID", [
        {
          path: "branch",
          message: "Branch not found",
        },
      ]);
    }

    // Validate category exists
    const category = await categoryRepository.findById(data.category);
    if (!category) {
      throw new ValidationError("Invalid category ID", [
        {
          path: "category",
          message: "Category not found",
        },
      ]);
    }

    const dressData = { ...data, code };
    return await this.dressRepository.create(dressData);
  }

  async findById(id: string) {
    const dress = await this.dressRepository.findByIdWithPopulate(id);
    if (!dress) {
      throw new NotFoundError("Dress not found");
    }
    return dress;
  }

  async findAll(
    search?: string,
    filters?: DressFilters,
    skip: number = 0,
    limit: number = 10,
    branchIds?: string[] | null
  ): Promise<{ items: IDress[]; total: number }> {
    const filter: FilterQuery<IDress> = {
      ...buildSearchFilter<IDress>(["name", "description", "dressOwner"], search),
    };

    // Apply branch filter based on user access
    if (branchIds && branchIds.length > 0) {
      filter.branch = { $in: branchIds };
    } else if (filters?.branchId) {
      filter.branch = filters.branchId;
    }

    // Apply other filters
    if (filters?.categoryId) {
      filter.category = filters.categoryId;
    }

    if (filters?.color) {
      filter.color = filters.color;
    }

    if (filters?.size) {
      filter.size = filters.size;
    }

    const available = parseBoolean(filters?.available);
    if (available !== undefined) {
      filter.isAvailable = available;
    }

    const page = limit > 0 ? Math.floor(skip / limit) + 1 : 1;
    const result = await this.dressRepository.findAllWithPopulate(filter, {
      page,
      limit,
      sort: "createdAt",
      order: "desc",
    });

    return { items: result.data, total: result.total };
  }

  async update(id: string, dressData: any) {
    const data = this.validate(updateDressSchema, dressData);

    // Check if dress exists
    const existingDress = await this.dressRepository.findById(id);
    if (!existingDress) {
      throw new NotFoundError("Dress not found");
    }

    // If code is being updated, validate uniqueness
    if (data.code !== undefined) {
      const code = typeof data.code === 'string' ? parseInt(data.code, 10) : data.code;
      if (isNaN(code)) {
        throw new ValidationError("Invalid dress code", [
          {
            path: "code",
            message: "Dress code must be a valid number",
          },
        ]);
      }

      // Check if code already exists (excluding current dress)
      const dressWithCode = await this.dressRepository.findByCode(code, id);
      if (dressWithCode) {
        throw new ValidationError("Dress code already exists", [
          {
            path: "code",
            message: "A dress with this code already exists. Please use a different code.",
          },
        ]);
      }

      // Update code in data object
      const updateData = { ...data, code };
      Object.assign(data, updateData);
    }

    // Validate branch if provided
    if (data.branch) {
      const branch = await branchRepository.findById(data.branch);
      if (!branch) {
        throw new ValidationError("Invalid branch ID", [
          {
            path: "branch",
            message: "Branch not found",
          },
        ]);
      }
    }

    // Validate category if provided
    if (data.category) {
      const category = await categoryRepository.findById(data.category);
      if (!category) {
        throw new ValidationError("Invalid category ID", [
          {
            path: "category",
            message: "Category not found",
          },
        ]);
      }
    }

    const dress = await this.dressRepository.update(id, data as any);
    if (!dress) {
      throw new NotFoundError("Dress not found");
    }
    return dress;
  }

  async delete(id: string) {
    const deleted = await this.dressRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Dress not found");
    }
    return { message: "Dress deleted successfully" };
  }

  async findRelated(id: string) {
    return await this.dressRepository.findRelated(id);
  }
}

export const dressService = new DressService();
