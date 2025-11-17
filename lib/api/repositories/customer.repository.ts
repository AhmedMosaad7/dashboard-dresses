/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterQuery } from "mongoose";
import { BaseRepository } from "./base.repository";
import { CustomerModel } from "@/models";
import type { ICustomer } from "@/types";
import type { PaginationOptions } from "@/types/api.type";

class CustomerRepository extends BaseRepository<any> {
  constructor() {
    super(CustomerModel);
  }

  async findByPhone(phone: string): Promise<ICustomer | null> {
    return await this.findOne({ phone });
  }

  async existsByPhone(phone: string, excludeId?: string): Promise<boolean> {
    const filter: FilterQuery<ICustomer> = { phone };
    if (excludeId) {
      filter._id = { $ne: excludeId };
    }
    return await this.exists(filter);
  }

  async searchCustomers(
    searchTerm: string,
    options: PaginationOptions = { page: 1, limit: 10 }
  ) {
    const filter: FilterQuery<any> = {
      $or: [
        { name: { $regex: searchTerm, $options: "i" } },
        { phone: { $regex: searchTerm, $options: "i" } },
        { address: { $regex: searchTerm, $options: "i" } },
      ],
    };

    return await this.findAll(filter, options);
  }
}

export const customerRepository = new CustomerRepository();
