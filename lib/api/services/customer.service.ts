/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { customerRepository } from "../repositories/customer.repository";
import { NotFoundError, ValidationError } from "../utils/errors";
import {
  createCustomerSchema,
  updateCustomerSchema,
} from "../validations/customer.validator";
import type { PaginationOptions } from "@/types/api.type";
import { buildSearchFilter } from "../utils/query";
import { FilterQuery } from "mongoose";
import { ICustomer } from "@/types";

class CustomerService extends BaseService {
  private customerRepository = customerRepository;

  constructor() {
    super();
  }

  async create(customerData: any) {
    const data = this.validate(createCustomerSchema, customerData);

    // Check if phone already exists
    const existingCustomer = await this.customerRepository.findByPhone(data.phone);
    if (existingCustomer) {
      throw new ValidationError("A customer with this phone number already exists", [
        {
          path: "phone",
          message: "This phone number is already registered",
        },
      ]);
    }

    return await this.customerRepository.create(data);
  }

  async findById(id: string) {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new NotFoundError("Customer not found");
    }
    return customer;
  }

  async findAll(
    search?: string,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: ICustomer[]; total: number }> {
    const filter: FilterQuery<ICustomer> = {
      ...buildSearchFilter<ICustomer>(["name", "phone", "address"], search),
    };

    const page = limit > 0 ? Math.floor(skip / limit) + 1 : 1;
    const result = await this.customerRepository.findAll(filter, {
      page,
      limit,
      sort: "createdAt",
      order: "desc",
    });

    return { items: result.data, total: result.total };
  }

  async update(id: string, customerData: any) {
    const data = this.validate(updateCustomerSchema, customerData);

    // Check if phone is being changed and if it already exists
    if (data.phone) {
      const phoneExists = await this.customerRepository.existsByPhone(data.phone, id);
      if (phoneExists) {
        throw new ValidationError("A customer with this phone number already exists", [
          {
            path: "phone",
            message: "This phone number is already registered",
          },
        ]);
      }
    }

    const customer = await this.customerRepository.update(id, data as any);
    if (!customer) {
      throw new NotFoundError("Customer not found");
    }
    return customer;
  }

  async delete(id: string) {
    const deleted = await this.customerRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Customer not found");
    }
    return { message: "Customer deleted successfully" };
  }

  async searchCustomers(searchTerm: string, options: PaginationOptions) {
    return await this.customerRepository.searchCustomers(searchTerm, options);
  }
}

export const customerService = new CustomerService();
