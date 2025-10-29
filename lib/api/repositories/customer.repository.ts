import { FilterQuery } from 'mongoose';
import { Customer } from '@/models';
import { ICustomer, CreateCustomerDTO, UpdateCustomerDTO } from '@/types';

export class CustomerRepository {
  async create(data: CreateCustomerDTO): Promise<ICustomer> {
    const customer = new Customer(data);
    return await customer.save();
  }

  async findById(id: string): Promise<ICustomer | null> {
    return await Customer.findById(id).exec();
  }

  async findByPhone(phone: string): Promise<ICustomer | null> {
    return await Customer.findOne({ phone }).exec();
  }

  async findAll(
    filter: FilterQuery<ICustomer>,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: ICustomer[]; total: number }> {
    const [items, total] = await Promise.all([
      Customer.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }).exec(),
      Customer.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async update(id: string, data: UpdateCustomerDTO): Promise<ICustomer | null> {
    return await Customer.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string): Promise<ICustomer | null> {
    return await Customer.findByIdAndDelete(id).exec();
  }

  async exists(id: string): Promise<boolean> {
    const count = await Customer.countDocuments({ _id: id }).exec();
    return count > 0;
  }

  async existsByPhone(phone: string, excludeId?: string): Promise<boolean> {
    const filter: FilterQuery<ICustomer> = { phone };
    if (excludeId) {
      filter._id = { $ne: excludeId };
    }
    const count = await Customer.countDocuments(filter).exec();
    return count > 0;
  }
}

export const customerRepository = new CustomerRepository();

