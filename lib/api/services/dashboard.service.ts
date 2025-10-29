import { FilterQuery } from 'mongoose';
import { rentalRepository } from '../repositories/rental.repository';
import { dressRepository } from '../repositories/dress.repository';
import { Rental, Dress } from '@/models';
import { DashboardStats, RevenueByOwner } from '@/types';
import { RENTAL_STATUS } from '@/lib/constants';

export class DashboardService {
  async getStats(branchIds?: string[] | null): Promise<DashboardStats> {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Build base rental filter
    const rentalFilter: FilterQuery<any> = {};

    // Get all data
    const [activeRentals, upcomingRentals, totalRevenue, thisMonthRevenue, lastMonthRevenue] = await Promise.all([
      rentalRepository.countByStatus(RENTAL_STATUS.ACTIVE, branchIds || undefined),
      rentalRepository.findUpcomingReturns(7, branchIds || undefined),
      this.calculateRevenue({}, branchIds),
      this.calculateRevenue({ createdAt: { $gte: firstDayOfMonth } }, branchIds),
      this.calculateRevenue(
        { createdAt: { $gte: firstDayOfLastMonth, $lte: lastDayOfLastMonth } },
        branchIds
      ),
    ]);

    // Count available dresses
    let availableDresses = 0;
    if (branchIds && branchIds.length > 0) {
      for (const branchId of branchIds) {
        availableDresses += await dressRepository.countByBranch(branchId, true);
      }
    } else {
      availableDresses = await Dress.countDocuments({ isAvailable: true }).exec();
    }

    return {
      revenue: {
        total: totalRevenue,
        thisMonth: thisMonthRevenue,
        lastMonth: lastMonthRevenue,
      },
      activeRentals,
      availableDresses,
      upcomingReturns: {
        count: upcomingRentals.length,
        rentals: upcomingRentals.map((rental: any) => ({
          _id: rental._id.toString(),
          dressName: rental.dress?.name || 'Unknown',
          customerName: rental.customer?.name || 'Unknown',
          endDate: rental.endDate,
        })),
      },
    };
  }

  async getRevenueByOwner(branchIds?: string[] | null): Promise<RevenueByOwner[]> {
    // Aggregation pipeline
    const pipeline: any[] = [
      {
        $lookup: {
          from: 'dresses',
          localField: 'dress',
          foreignField: '_id',
          as: 'dressInfo',
        },
      },
      { $unwind: '$dressInfo' },
    ];

    // Filter by branch if needed
    if (branchIds && branchIds.length > 0) {
      pipeline.push({
        $match: {
          'dressInfo.branch': { $in: branchIds.map((id) => id) },
        },
      });
    }

    pipeline.push(
      {
        $group: {
          _id: {
            owner: '$dressInfo.dressOwner',
            dressId: '$dressInfo._id',
            dressName: '$dressInfo.name',
          },
          revenue: { $sum: '$rentPrice' },
          rentalsCount: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.owner',
          totalRevenue: { $sum: '$revenue' },
          rentalsCount: { $sum: '$rentalsCount' },
          dresses: {
            $push: {
              dressId: '$_id.dressId',
              dressName: '$_id.dressName',
              revenue: '$revenue',
              rentalsCount: '$rentalsCount',
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          dressOwner: '$_id',
          totalRevenue: 1,
          rentalsCount: 1,
          dresses: 1,
        },
      },
      { $sort: { totalRevenue: -1 } }
    );

    const result = await Rental.aggregate(pipeline).exec();
    return result;
  }

  private async calculateRevenue(
    filter: FilterQuery<any>,
    branchIds?: string[] | null
  ): Promise<number> {
    if (branchIds && branchIds.length > 0) {
      // Need to aggregate with dress join to filter by branch
      const pipeline: any[] = [
        {
          $lookup: {
            from: 'dresses',
            localField: 'dress',
            foreignField: '_id',
            as: 'dressInfo',
          },
        },
        { $unwind: '$dressInfo' },
        {
          $match: {
            ...filter,
            'dressInfo.branch': { $in: branchIds.map((id) => id) },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$rentPrice' },
          },
        },
      ];

      const result = await Rental.aggregate(pipeline).exec();
      return result.length > 0 ? result[0].total : 0;
    }

    return await rentalRepository.calculateRevenue(filter);
  }
}

export const dashboardService = new DashboardService();

