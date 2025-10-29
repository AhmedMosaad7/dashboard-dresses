import { FilterQuery } from 'mongoose';
import { Rental } from '@/models';
import { IRental, CreateRentalDTO, UpdateRentalDTO } from '@/types';

export class RentalRepository {
  async create(data: CreateRentalDTO): Promise<IRental> {
    const rental = new Rental(data);
    return await rental.save();
  }

  async findById(id: string, populate: boolean = false): Promise<IRental | null> {
    const query = Rental.findById(id);
    
    if (populate) {
      query
        .populate({
          path: 'dress',
          select: 'name photos branch',
          populate: { path: 'branch', select: 'name' },
        })
        .populate('customer', 'name phone');
    }
    
    return await query.exec();
  }

  async findAll(
    filter: FilterQuery<IRental>,
    skip: number = 0,
    limit: number = 10,
    populate: boolean = false
  ): Promise<{ items: IRental[]; total: number }> {
    const query = Rental.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
    
    if (populate) {
      query
        .populate({
          path: 'dress',
          select: 'name photos branch',
          populate: { path: 'branch', select: 'name' },
        })
        .populate('customer', 'name phone');
    }

    const [items, total] = await Promise.all([
      query.exec(),
      Rental.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async update(id: string, data: UpdateRentalDTO): Promise<IRental | null> {
    return await Rental.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate({
        path: 'dress',
        select: 'name photos branch',
        populate: { path: 'branch', select: 'name' },
      })
      .populate('customer', 'name phone')
      .exec();
  }

  async delete(id: string): Promise<IRental | null> {
    return await Rental.findByIdAndDelete(id).exec();
  }

  async countByStatus(status: string, branchIds?: string[]): Promise<number> {
    const filter: FilterQuery<IRental> = { status };
    
    if (branchIds) {
      // Need to join with Dress to filter by branch
      const rentals = await Rental.find(filter).populate('dress', 'branch').exec();
      return rentals.filter((rental) => {
        const dress = rental.dress as any;
        return dress && branchIds.includes(dress.branch?.toString());
      }).length;
    }
    
    return await Rental.countDocuments(filter).exec();
  }

  async findUpcomingReturns(daysAhead: number = 7, branchIds?: string[]): Promise<IRental[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + daysAhead);

    const filter: FilterQuery<IRental> = {
      status: 'active',
      endDate: { $gte: now, $lte: futureDate },
    };

    const query = Rental.find(filter)
      .populate({
        path: 'dress',
        select: 'name branch',
        populate: { path: 'branch', select: 'name' },
      })
      .populate('customer', 'name')
      .sort({ endDate: 1 });

    const rentals = await query.exec();

    if (branchIds) {
      return rentals.filter((rental) => {
        const dress = rental.dress as any;
        return dress && dress.branch && branchIds.includes(dress.branch._id?.toString());
      });
    }

    return rentals;
  }

  async calculateRevenue(filter: FilterQuery<IRental>): Promise<number> {
    const result = await Rental.aggregate([
      { $match: filter },
      { $group: { _id: null, total: { $sum: '$rentPrice' } } },
    ]);

    return result.length > 0 ? result[0].total : 0;
  }

  async findActiveRentalForDress(dressId: string): Promise<IRental | null> {
    return await Rental.findOne({
      dress: dressId,
      status: 'active',
    }).exec();
  }
}

export const rentalRepository = new RentalRepository();

