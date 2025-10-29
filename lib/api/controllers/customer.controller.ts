import { customerService } from '../services/customer.service';
import { createCustomerSchema, updateCustomerSchema, CreateCustomerInput, UpdateCustomerInput } from '../validations/customer.validator';

export class CustomerController {
  async create(data: unknown) {
    const validatedData = createCustomerSchema.parse(data) as CreateCustomerInput;
    return await customerService.create(validatedData);
  }

  async findById(id: string) {
    return await customerService.findById(id);
  }

  async findAll(search?: string, skip?: number, limit?: number) {
    return await customerService.findAll(search, skip, limit);
  }

  async update(id: string, data: unknown) {
    const validatedData = updateCustomerSchema.parse(data) as UpdateCustomerInput;
    return await customerService.update(id, validatedData);
  }

  async delete(id: string) {
    await customerService.delete(id);
    return { message: 'Customer deleted successfully' };
  }
}

export const customerController = new CustomerController();

