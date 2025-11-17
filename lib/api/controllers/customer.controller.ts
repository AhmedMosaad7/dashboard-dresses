import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { customerService } from "../services/customer.service";

class CustomerController extends BaseController {
  private customerService = customerService;

  constructor() {
    super();
  }

  async getAll(request: NextRequest) {
    return this.handleRequest(async () => {
      const options = this.getPaginationParams(request);
      const { searchParams } = new URL(request.url);
      const searchTerm = searchParams.get("search");

      let result;
      if (searchTerm) {
        result = await this.customerService.searchCustomers(searchTerm, options);
      } else {
        const skip = (options.page - 1) * options.limit;
        const resultWithItems = await this.customerService.findAll(
          undefined,
          skip,
          options.limit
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
        "Customers retrieved successfully"
      );
    });
  }

  async getById(id: string) {
    return this.handleRequest(async () => {
      const customer = await this.customerService.findById(id);
      return this.success(customer);
    });
  }

  async create(request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const customer = await this.customerService.create(body);
      return this.created(customer, "Customer created successfully");
    });
  }

  async update(id: string, request: NextRequest) {
    return this.handleRequest(async () => {
      const body = await request.json();
      const customer = await this.customerService.update(id, body);
      return this.success(customer, "Customer updated successfully");
    });
  }

  async delete(id: string) {
    return this.handleRequest(async () => {
      await this.customerService.delete(id);
      return this.success(null, "Customer deleted successfully");
    });
  }
}

export const customerController = new CustomerController();
