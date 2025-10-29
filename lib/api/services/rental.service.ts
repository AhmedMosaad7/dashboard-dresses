import { FilterQuery } from 'mongoose';
import { rentalRepository } from '../repositories/rental.repository';
import { dressRepository } from '../repositories/dress.repository';
import { customerRepository } from '../repositories/customer.repository';
import { discountService } from './discount.service';
import { NotFoundError, ValidationError } from '../utils/errors';
import { IRental, CreateRentalDTO, UpdateRentalDTO, RentalFilters } from '@/types';
import { parseDate } from '../utils/query';
import { RENTAL_STATUS } from '@/lib/constants';

export class RentalService {
  async create(data: CreateRentalDTO): Promise<IRental> {
    // Validate dress exists
    const dress = await dressRepository.findById(data.dress);
    if (!dress) {
      throw new NotFoundError('Dress');
    }

    // Check if dress is available
    if (!dress.isAvailable) {
      throw new ValidationError('This dress is not available for rental');
    }

    // Check if dress has active rental
    const activeRental = await rentalRepository.findActiveRentalForDress(data.dress);
    if (activeRental) {
      throw new ValidationError('This dress is currently rented');
    }

    // Validate customer exists
    const customerExists = await customerRepository.exists(data.customer);
    if (!customerExists) {
      throw new NotFoundError('Customer');
    }

    // Automatically apply discount to rentPrice
    const originalPrice = data.rentPrice || dress.rentalPrice;
    const discountResult = await discountService.calculateDiscount(data.dress, originalPrice);
    
    // Use discounted price if discount was applied, otherwise use original
    const finalRentPrice = discountResult.discountApplied ? discountResult.finalPrice : originalPrice;

    // Create rental with discounted price
    const rentalData = {
      ...data,
      rentPrice: finalRentPrice,
    };

    const rental = await rentalRepository.create(rentalData);

    // Mark dress as unavailable
    await dressRepository.update(data.dress, { isAvailable: false });

    return await rentalRepository.findById(rental._id, true) as IRental;
  }

  async findById(id: string): Promise<IRental> {
    const rental = await rentalRepository.findById(id, true);
    if (!rental) {
      throw new NotFoundError('Rental');
    }
    return rental;
  }

  async findAll(
    search?: string,
    filters?: RentalFilters,
    skip: number = 0,
    limit: number = 10,
    branchIds?: string[] | null
  ): Promise<{ items: IRental[]; total: number }> {
    const filter: FilterQuery<IRental> = {};

    // Status filter
    if (filters?.status) {
      filter.status = filters.status;
    }

    // Customer filter
    if (filters?.customerId) {
      filter.customer = filters.customerId;
    }

    // Date range filters
    if (filters?.dateFrom) {
      const dateFrom = parseDate(filters.dateFrom);
      if (dateFrom) {
        filter.startDate = { $gte: dateFrom };
      }
    }

    if (filters?.dateTo) {
      const dateTo = parseDate(filters.dateTo);
      if (dateTo) {
        filter.endDate = { $lte: dateTo };
      }
    }

    // Get rentals
    let result = await rentalRepository.findAll(filter, skip, limit, true);

    // Filter by branch if needed (after populating dress)
    if (branchIds && branchIds.length > 0) {
      const filteredItems = result.items.filter((rental) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const dress = rental.dress as any;
        return dress && dress.branch && branchIds.includes(dress.branch._id?.toString() || dress.branch.toString());
      });

      // Recalculate total (this is approximate, ideally we'd filter in the database)
      result = { items: filteredItems, total: filteredItems.length };
    }

    return result;
  }

  async update(id: string, data: UpdateRentalDTO): Promise<IRental> {
    const rental = await rentalRepository.findById(id);
    if (!rental) {
      throw new NotFoundError('Rental');
    }

    // If status is being changed to completed or cancelled, mark dress as available
    if (data.status && data.status !== RENTAL_STATUS.ACTIVE && rental.status === RENTAL_STATUS.ACTIVE) {
      await dressRepository.update(rental.dress.toString(), { isAvailable: true });
    }

    const updatedRental = await rentalRepository.update(id, data);
    if (!updatedRental) {
      throw new NotFoundError('Rental');
    }
    return updatedRental;
  }

  async delete(id: string): Promise<void> {
    const rental = await rentalRepository.delete(id);
    if (!rental) {
      throw new NotFoundError('Rental');
    }
  }
}

export const rentalService = new RentalService();

