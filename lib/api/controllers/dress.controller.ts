import { dressService } from '../services/dress.service';
import { createDressSchema, updateDressSchema, CreateDressInput, UpdateDressInput } from '../validations/dress.validator';
import { DressFilters } from '@/types';

export class DressController {
  async create(data: unknown) {
    const validatedData = createDressSchema.parse(data) as CreateDressInput;
    return await dressService.create(validatedData);
  }

  async findById(id: string) {
    return await dressService.findById(id);
  }

  async findAll(
    search?: string,
    filters?: DressFilters,
    skip?: number,
    limit?: number,
    branchIds?: string[] | null
  ) {
    return await dressService.findAll(search, filters, skip, limit, branchIds);
  }

  async update(id: string, data: unknown) {
    const validatedData = updateDressSchema.parse(data) as UpdateDressInput;
    return await dressService.update(id, validatedData);
  }

  async delete(id: string) {
    await dressService.delete(id);
    return { message: 'Dress deleted successfully' };
  }

  async findRelated(id: string) {
    return await dressService.findRelated(id);
  }
}

export const dressController = new DressController();

