import { FilterQuery } from 'mongoose';
import { Discount } from '@/models';
import { IDiscount, CreateDiscountDTO, UpdateDiscountDTO } from '@/types';

export class DiscountRepository {
  async create(data: CreateDiscountDTO): Promise<IDiscount> {
    const discount = new Discount(data);
    return await discount.save();
  }

  async findById(id: string): Promise<IDiscount | null> {
    return await Discount.findById(id).exec();
  }

  async findAll(
    filter: FilterQuery<IDiscount>,
    skip: number = 0,
    limit: number = 10
  ): Promise<{ items: IDiscount[]; total: number }> {
    const [items, total] = await Promise.all([
      Discount.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }).exec(),
      Discount.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async update(id: string, data: UpdateDiscountDTO): Promise<IDiscount | null> {
    return await Discount.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string): Promise<IDiscount | null> {
    return await Discount.findByIdAndDelete(id).exec();
  }

  async findActiveDiscounts(now: Date = new Date()): Promise<IDiscount[]> {
    return await Discount.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    }).exec();
  }

  async findApplicableDiscounts(
    applyTo: string,
    targetId?: string,
    now: Date = new Date()
  ): Promise<IDiscount[]> {
    const filter: FilterQuery<IDiscount> = {
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
      $or: [
        { applyTo: 'all' },
        { applyTo, targetId },
      ],
    };

    return await Discount.find(filter).exec();
  }
}

export const discountRepository = new DiscountRepository();

