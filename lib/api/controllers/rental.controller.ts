import { rentalService } from '../services/rental.service';
import { createRentalSchema, updateRentalSchema, CreateRentalInput, UpdateRentalInput } from '../validations/rental.validator';
import { RentalFilters } from '@/types';

export class RentalController {
  async create(data: unknown) {
    const validatedData = createRentalSchema.parse(data) as CreateRentalInput;
    return await rentalService.create(validatedData);
  }

  async findById(id: string) {
    return await rentalService.findById(id);
  }

  async findAll(
    search?: string,
    filters?: RentalFilters,
    skip?: number,
    limit?: number,
    branchIds?: string[] | null
  ) {
    return await rentalService.findAll(search, filters, skip, limit, branchIds);
  }

  async update(id: string, data: unknown) {
    const validatedData = updateRentalSchema.parse(data) as UpdateRentalInput;
    return await rentalService.update(id, validatedData);
  }

  async delete(id: string) {
    await rentalService.delete(id);
    return { message: 'Rental deleted successfully' };
  }
}

export const rentalController = new RentalController();

