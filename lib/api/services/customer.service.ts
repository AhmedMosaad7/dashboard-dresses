import { FilterQuery } from 'mongoose';
import { customerRepository } from '../repositories/customer.repository';
import { NotFoundError, ConflictError } from '../utils/errors';
import { ICustomer, CreateCustomerDTO, UpdateCustomerDTO } from '@/types';
import { buildSearchFilter } from '../utils/query';

export class CustomerService {
  async create(data: CreateCustomerDTO): Promise<ICustomer> {
    // Check if phone already exists
    const existingCustomer = await customerRepository.findByPhone(data.phone);
    if (existingCustomer) {
      throw new ConflictError('A customer with this phone number already exists');
    }

    return await customerRepository.create(data);
  }

  async findById(id: string): Promise<ICustomer> {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw new NotFoundError('Customer');
    }
    return customer;
  }

  async findAll(
    search?: string,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: ICustomer[]; total: number }> {
    const filter: FilterQuery<ICustomer> = {
      ...buildSearchFilter<ICustomer>(['name', 'phone', 'address'], search),
    };

    return await customerRepository.findAll(filter, skip, limit);
  }

  async update(id: string, data: UpdateCustomerDTO): Promise<ICustomer> {
    // Check if phone is being changed and if it already exists
    if (data.phone) {
      const phoneExists = await customerRepository.existsByPhone(data.phone, id);
      if (phoneExists) {
        throw new ConflictError('A customer with this phone number already exists');
      }
    }

    const customer = await customerRepository.update(id, data);
    if (!customer) {
      throw new NotFoundError('Customer');
    }
    return customer;
  }

  async delete(id: string): Promise<void> {
    const customer = await customerRepository.delete(id);
    if (!customer) {
      throw new NotFoundError('Customer');
    }
  }
}

export const customerService = new CustomerService();

