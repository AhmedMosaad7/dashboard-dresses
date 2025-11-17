/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Model,
  Document,
  FilterQuery,
  UpdateQuery,
  QueryOptions,
} from "mongoose";

import type { PaginationOptions } from "@/types/api.type";

export class BaseRepository<T extends Document> {
  protected model: Model<T>;

  constructor(model: Model<T>) {
    this.model = model;
  }

  /**
   * Helper to transform dot-notated string to nested populate object
   * e.g. "a.b.c" -> { path: "a", populate: { path: "b", populate: { path: "c" } } }
   */
  private buildNestedPopulate(pathStr: string): any {
    const parts = pathStr.split(".");
    if (parts.length === 1) {
      return { path: parts[0] };
    }
    return {
      path: parts[0],
      populate: this.buildNestedPopulate(parts.slice(1).join(".")),
    };
  }

  /**
   * Process populate option and return array of populate objects
   * Handles both simple strings and dot-notated nested paths
   */
  private processPopulateOption(populate: string | string[]): any[] {
    const populateList = Array.isArray(populate) ? populate : [populate];
    return populateList.map((p) =>
      typeof p === "string" && p.includes(".") ? this.buildNestedPopulate(p) : p
    );
  }

  async create(data: Partial<T>): Promise<T> {
    const document = await this.model.create(data);
    return document;
  }

  async findById(id: string, populate?: string | string[]): Promise<T | null> {
    let query = this.model.findById(id);

    if (populate) {
      // Work around "complex union" type error by applying populate iteratively
      const populateOptions = Array.isArray(populate) ? populate : [populate];
      for (const pop of populateOptions) {
        // Fix union too complex error by forcing "as any"
        query = (query as any).populate(
          typeof pop === "string" && pop.includes(".")
            ? this.buildNestedPopulate(pop)
            : pop
        );
      }
    }

    return await query.exec();
  }

  async findOne(
    filter: FilterQuery<T>,
    populate?: string | string[]
  ): Promise<T | null> {
    let query = this.model.findOne(filter);

    if (populate) {
      const toPopulate = this.processPopulateOption(populate);
      query = (query as any).populate(toPopulate);
    }

    return await query.exec();
  }

  async findAll(
    filter: FilterQuery<T> = {},
    options: PaginationOptions & { populate?: string | string[] } = {
      page: 1,
      limit: 10,
      sort: "createdAt",
      order: "desc",
    }
  ): Promise<{ data: T[]; total: number }> {
    const { page, limit, sort, order, populate } = options;
    const skip = (page - 1) * limit;
    const sortOrder = order === "asc" ? 1 : -1;

    let query = this.model
      .find(filter)
      .sort({ [sort || "createdAt"]: sortOrder })
      .skip(skip)
      .limit(limit);

    if (populate) {
      const toPopulate = this.processPopulateOption(populate);
      query = (query as any).populate(toPopulate);
    }

    const [data, total] = await Promise.all([
      (query as any).exec(),
      this.model.countDocuments(filter),
    ]);

    return { data, total };
  }

  async update(
    id: string,
    data: UpdateQuery<T>,
    options?: QueryOptions
  ): Promise<T | null> {
    return await this.model
      .findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
        ...options,
      })
      .exec();
  }

  async delete(id: string): Promise<T | null> {
    return await this.model.findByIdAndDelete(id).exec();
  }

  async count(filter: FilterQuery<T> = {}): Promise<number> {
    return await this.model.countDocuments(filter);
  }

  async exists(filter: FilterQuery<T>): Promise<boolean> {
    const count = await this.model.countDocuments(filter).limit(1);
    return count > 0;
  }

  async updateMany(
    filter: FilterQuery<T>,
    data: UpdateQuery<T>
  ): Promise<number> {
    const result = await this.model.updateMany(filter, data);
    return result.modifiedCount;
  }

  async deleteMany(filter: FilterQuery<T>): Promise<number> {
    const result = await this.model.deleteMany(filter);
    return result.deletedCount;
  }
}


