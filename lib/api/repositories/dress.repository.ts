import { FilterQuery } from 'mongoose';
import { Dress } from '@/models';
import { IDress, CreateDressDTO, UpdateDressDTO } from '@/types';

export class DressRepository {
  async create(data: CreateDressDTO): Promise<IDress> {
    const dress = new Dress(data);
    return await dress.save();
  }

  async findById(id: string, populate: boolean = false): Promise<IDress | null> {
    const query = Dress.findById(id);
    
    if (populate) {
      query
        .populate('category', 'name')
        .populate('branch', 'name')
        .populate('relatedDresses', 'name photos');
    }
    
    return await query.exec();
  }

  async findAll(
    filter: FilterQuery<IDress>,
    skip: number = 0,
    limit: number = 10,
    populate: boolean = false
  ): Promise<{ items: IDress[]; total: number }> {
    const query = Dress.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
    
    if (populate) {
      query.populate('category', 'name').populate('branch', 'name');
    }

    const [items, total] = await Promise.all([
      query.exec(),
      Dress.countDocuments(filter).exec(),
    ]);

    return { items, total };
  }

  async update(id: string, data: UpdateDressDTO): Promise<IDress | null> {
    return await Dress.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('category', 'name')
      .populate('branch', 'name')
      .exec();
  }

  async delete(id: string): Promise<IDress | null> {
    return await Dress.findByIdAndDelete(id).exec();
  }

  async exists(id: string): Promise<boolean> {
    const count = await Dress.countDocuments({ _id: id }).exec();
    return count > 0;
  }

  async countByBranch(branchId: string, isAvailable?: boolean): Promise<number> {
    const filter: FilterQuery<IDress> = { branch: branchId };
    if (isAvailable !== undefined) {
      filter.isAvailable = isAvailable;
    }
    return await Dress.countDocuments(filter).exec();
  }

  async findRelated(dressId: string): Promise<IDress[]> {
    const dress = await Dress.findById(dressId).select('relatedDresses').exec();
    if (!dress || !dress.relatedDresses || dress.relatedDresses.length === 0) {
      return [];
    }
    
    return await Dress.find({ _id: { $in: dress.relatedDresses } })
      .select('name photos rentalPrice')
      .exec();
  }
}

export const dressRepository = new DressRepository();

