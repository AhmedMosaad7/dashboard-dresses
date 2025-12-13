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

    // Validate categories exist
    if (data.categories && data.categories.length > 0) {
      for (const categoryId of data.categories) {
        const category = await categoryRepository.findById(categoryId);
        if (!category) {
          throw new ValidationError("Invalid category ID", [
            {
              path: "categories",
              message: `Category ${categoryId} not found`,
            },
          ]);
        }
      }
    }

    const dressData = { ...data, code };
    const newDress = await this.dressRepository.create(dressData);

    // Bidirectional linking: Add this dress to the relatedDresses of selected dresses
    if (data.relatedDresses && data.relatedDresses.length > 0) {
      await this.updateBidirectionalRelations(newDress._id.toString(), [], data.relatedDresses);
    }

    return newDress;
  }

  /**
   * Find dress by ID or code
   * Supports both MongoDB ObjectId and numeric dress code
   */
  async findById(idOrCode: string) {
    try {
      // Use the new findByIdOrCodeWithPopulate method
      const dress = await this.dressRepository.findByIdOrCodeWithPopulate(idOrCode);
      if (!dress) {
        throw new NotFoundError("Dress not found");
      }
      return dress;
    } catch (error: any) {
      // Fallback: if populate fails due to schema mismatch, try without populate
      // This handles the case where the model hasn't been recompiled yet
      if (error.message?.includes('categories') || error.message?.includes('Cannot populate')) {
        const dress = await this.dressRepository.findByIdOrCode(idOrCode);
        if (!dress) {
          throw new NotFoundError("Dress not found");
        }
        // Manually populate categories
        const CategoryModel = (await import('@/models')).CategoryModel;
        const dressObj = dress.toObject ? dress.toObject() : dress;
        
        // Handle migration from old 'category' to new 'categories'
        let categoryIds: string[] = [];
        if (Array.isArray((dressObj as any).categories)) {
          categoryIds = (dressObj as any).categories.map((c: any) => 
            typeof c === 'object' ? c._id?.toString() : c?.toString()
          ).filter(Boolean);
        } else if ((dressObj as any).category) {
          // Old schema - migrate it
          const oldCategoryId = typeof (dressObj as any).category === 'object' 
            ? (dressObj as any).category._id?.toString() 
            : (dressObj as any).category?.toString();
          if (oldCategoryId) {
            categoryIds = [oldCategoryId];
            // Get the dress ID for update
            const dressId = (dressObj as any)._id?.toString();
            if (dressId) {
              // Update the document to use new schema
              await this.dressRepository.update(dressId, { 
                categories: categoryIds,
                $unset: { category: "" }
              });
            }
          }
        }
        
        // Populate categories manually
        if (categoryIds.length > 0) {
          const categories = await CategoryModel.find({ _id: { $in: categoryIds } });
          (dressObj as any).categories = categories;
        } else {
          (dressObj as any).categories = [];
        }
        
        // Also populate branch and relatedDresses if needed
        if (!(dressObj as any).branch || typeof (dressObj as any).branch === 'string') {
          const BranchModel = (await import('@/models')).BranchModel;
          const branchId = typeof (dressObj as any).branch === 'object' 
            ? (dressObj as any).branch._id?.toString() 
            : (dressObj as any).branch?.toString();
          if (branchId) {
            const branch = await BranchModel.findById(branchId);
            (dressObj as any).branch = branch;
          }
        }
        
        return dressObj as any;
      }
      throw error;
    }
  }

  async findAll(
    search?: string,
    filters?: DressFilters,
    skip: number = 0,
    limit: number = 10,
    branchIds?: string[] | null
  ): Promise<{ items: IDress[]; total: number }> {
    const filter: FilterQuery<IDress> = {
      ...buildSearchFilter<IDress>(["name", "description", "dressOwner" , "code"], search),
    };

    // Apply branch filter based on user access
    if (branchIds && branchIds.length > 0) {
      filter.branch = { $in: branchIds };
    } else if (filters?.branchId) {
      filter.branch = filters.branchId;
    }

    // Apply other filters
    if (filters?.categoryId) {
      filter.categories = { $in: [filters.categoryId] };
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
    
    try {
      const result = await this.dressRepository.findAllWithPopulate(filter, {
        page,
        limit,
        sort: "createdAt",
        order: "desc",
      });
      return { items: result.data, total: result.total };
    } catch (error: any) {
      // Fallback: if populate fails due to schema mismatch, try without populate
      if (error.message?.includes('categories') || error.message?.includes('Cannot populate')) {
        const result = await this.dressRepository.findAll(filter, {
          page,
          limit,
          sort: "createdAt",
          order: "desc",
        });
        
        // Manually populate categories for each dress
        const CategoryModel = (await import('@/models')).CategoryModel;
        const items = await Promise.all(result.data.map(async (dress: any) => {
          const dressObj = dress.toObject ? dress.toObject() : dress;
          
          // Handle migration from old 'category' to new 'categories'
          let categoryIds: string[] = [];
          if (Array.isArray(dressObj.categories)) {
            categoryIds = dressObj.categories.map((c: any) => 
              typeof c === 'object' ? c._id?.toString() : c?.toString()
            ).filter(Boolean);
          } else if (dressObj.category) {
            const oldCategoryId = typeof dressObj.category === 'object' 
              ? dressObj.category._id?.toString() 
              : dressObj.category?.toString();
            if (oldCategoryId) {
              categoryIds = [oldCategoryId];
            }
          }
          
          if (categoryIds.length > 0) {
            const categories = await CategoryModel.find({ _id: { $in: categoryIds } });
            dressObj.categories = categories;
          } else {
            dressObj.categories = [];
          }
          
          return dressObj;
        }));
        
        return { items, total: result.total };
      }
      throw error;
    }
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

    // Validate categories if provided
    if (data.categories && data.categories.length > 0) {
      for (const categoryId of data.categories) {
        const category = await categoryRepository.findById(categoryId);
        if (!category) {
          throw new ValidationError("Invalid category ID", [
            {
              path: "categories",
              message: `Category ${categoryId} not found`,
            },
          ]);
        }
      }
    }

    // Handle bidirectional related dresses linking
    if (data.relatedDresses !== undefined) {
      const oldRelatedDresses = existingDress.relatedDresses?.map((r: any) => 
        typeof r === 'object' ? r._id?.toString() : r?.toString()
      ).filter(Boolean) || [];
      const newRelatedDresses = data.relatedDresses || [];
      await this.updateBidirectionalRelations(id, oldRelatedDresses, newRelatedDresses);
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

  /**
   * Update bidirectional relations between dresses
   * When dress A is related to dress B, dress B should also be related to dress A
   */
  private async updateBidirectionalRelations(
    dressId: string,
    oldRelatedDresses: string[],
    newRelatedDresses: string[]
  ) {
    // Find dresses that were removed from relations
    const removedDresses = oldRelatedDresses.filter(id => !newRelatedDresses.includes(id));
    
    // Find dresses that were added to relations
    const addedDresses = newRelatedDresses.filter(id => !oldRelatedDresses.includes(id));

    // Remove this dress from the relatedDresses of removed dresses
    for (const removedId of removedDresses) {
      const removedDress = await this.dressRepository.findById(removedId);
      if (removedDress) {
        const updatedRelated = (removedDress.relatedDresses || [])
          .map((r: any) => typeof r === 'object' ? r._id?.toString() : r?.toString())
          .filter((id: string) => id && id !== dressId);
        await this.dressRepository.update(removedId, { relatedDresses: updatedRelated });
      }
    }

    // Add this dress to the relatedDresses of added dresses
    for (const addedId of addedDresses) {
      const addedDress = await this.dressRepository.findById(addedId);
      if (addedDress) {
        const currentRelated = (addedDress.relatedDresses || [])
          .map((r: any) => typeof r === 'object' ? r._id?.toString() : r?.toString())
          .filter(Boolean);
        if (!currentRelated.includes(dressId)) {
          currentRelated.push(dressId);
          await this.dressRepository.update(addedId, { relatedDresses: currentRelated });
        }
      }
    }
  }
}

export const dressService = new DressService();
