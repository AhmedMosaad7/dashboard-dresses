/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseService } from "./base.service";
import { FilterQuery } from 'mongoose';
import { rentalRepository } from '../repositories/rental.repository';
import { dressRepository } from '../repositories/dress.repository';
import { RentalModel, DressModel } from '@/models';
import { DashboardStats, RevenueByOwner } from '@/types';
import { RENTAL_STATUS } from '@/lib/constants';

class DashboardService extends BaseService {
  constructor() {
    super();
  }
  async getStats(
    branchIds?: string[] | null,
    startDate?: string,
    endDate?: string,
    period?: string
  ): Promise<DashboardStats> {
    const now = new Date();
    
    // Calculate date range based on period or custom dates
    let filterStartDate: Date | undefined;
    let filterEndDate: Date | undefined;
    
    if (startDate && endDate) {
      // Custom date range
      filterStartDate = new Date(startDate);
      filterEndDate = new Date(endDate);
      filterEndDate.setHours(23, 59, 59, 999);
    } else if (period) {
      filterEndDate = new Date();
      filterEndDate.setHours(23, 59, 59, 999);
      
      switch (period) {
        case 'today':
          filterStartDate = new Date();
          filterStartDate.setHours(0, 0, 0, 0);
          break;
        case 'yesterday':
          filterStartDate = new Date();
          filterStartDate.setDate(filterStartDate.getDate() - 1);
          filterStartDate.setHours(0, 0, 0, 0);
          filterEndDate = new Date();
          filterEndDate.setDate(filterEndDate.getDate() - 1);
          filterEndDate.setHours(23, 59, 59, 999);
          break;
        case 'week':
          filterStartDate = new Date();
          filterStartDate.setDate(filterStartDate.getDate() - 7);
          filterStartDate.setHours(0, 0, 0, 0);
          break;
        case 'month':
          filterStartDate = new Date();
          filterStartDate.setMonth(filterStartDate.getMonth() - 1);
          filterStartDate.setHours(0, 0, 0, 0);
          break;
        case 'quarter':
          filterStartDate = new Date();
          filterStartDate.setMonth(filterStartDate.getMonth() - 3);
          filterStartDate.setHours(0, 0, 0, 0);
          break;
        case 'year':
          filterStartDate = new Date();
          filterStartDate.setFullYear(filterStartDate.getFullYear() - 1);
          filterStartDate.setHours(0, 0, 0, 0);
          break;
      }
    }
    
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Build filter for completed rentals
    const completedRentalsFilter: any = { status: RENTAL_STATUS.COMPLETED };
    
    // Add date filter if specified
    if (filterStartDate && filterEndDate) {
      completedRentalsFilter.updatedAt = { $gte: filterStartDate, $lte: filterEndDate };
    }
    
    // Get all data
    const [activeRentals, upcomingRentals, totalRevenue, thisMonthRevenue, lastMonthRevenue, totalDresses, totalCustomers] = await Promise.all([
      rentalRepository.countByStatus(RENTAL_STATUS.ACTIVE, branchIds || undefined),
      rentalRepository.findUpcomingReturns(7, branchIds || undefined),
      this.calculateRevenue(completedRentalsFilter, branchIds),
      this.calculateRevenue({ status: RENTAL_STATUS.COMPLETED, updatedAt: { $gte: firstDayOfMonth } }, branchIds),
      this.calculateRevenue(
        { status: RENTAL_STATUS.COMPLETED, updatedAt: { $gte: firstDayOfLastMonth, $lte: lastDayOfLastMonth } },
        branchIds
      ),
      this.countDresses(branchIds),
      this.countCustomers(),
    ]);

    // Count available dresses
    let availableDresses = 0;
    if (branchIds && branchIds.length > 0) {
      for (const branchId of branchIds) {
        availableDresses += await dressRepository.countByBranch(branchId, true);
      }
    } else {
      availableDresses = await DressModel.countDocuments({ isAvailable: true }).exec();
    }

    return {
      totalRevenue,
      activeRentals,
      totalDresses,
      totalCustomers,
      revenue: {
        total: totalRevenue,
        thisMonth: thisMonthRevenue,
        lastMonth: lastMonthRevenue,
      },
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

  async getRevenueData(
    branchIds?: string[] | null,
    groupBy: "day" | "week" | "month" = "day",
    startDate?: string,
    endDate?: string
  ): Promise<Array<{ date: string; revenue: number; count: number }>> {
    // Calculate date range - default to last 30 days
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Build pipeline
    const pipeline: any[] = [];

    // Match completed rentals within date range
    pipeline.push({
      $match: {
        status: RENTAL_STATUS.COMPLETED,
        updatedAt: { $gte: start, $lte: end },
      },
    });

    // Filter by branch if needed
    if (branchIds && branchIds.length > 0) {
      pipeline.push(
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
            'dressInfo.branch': { $in: branchIds.map((id) => id) },
          },
        }
      );
    }

    // Group by date
    let dateFormat: any;
    switch (groupBy) {
      case "month":
        dateFormat = { $dateToString: { format: "%Y-%m", date: "$updatedAt" } };
        break;
      case "week":
        dateFormat = { $dateToString: { format: "%Y-W%V", date: "$updatedAt" } };
        break;
      case "day":
      default:
        dateFormat = { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } };
        break;
    }

    pipeline.push(
      {
        $group: {
          _id: dateFormat,
          revenue: { $sum: '$rentPrice' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          date: '$_id',
          revenue: 1,
          count: 1,
        },
      },
      { $sort: { date: 1 } }
    );

    const result = await RentalModel.aggregate(pipeline).exec();
    return result;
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

    const result = await RentalModel.aggregate(pipeline).exec();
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

      const result = await RentalModel.aggregate(pipeline).exec();
      return result.length > 0 ? result[0].total : 0;
    }

    const pipeline: any[] = [
      {
        $match: filter,
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$rentPrice' },
        },
      },
    ];

    const result = await RentalModel.aggregate(pipeline).exec();
    return result.length > 0 ? result[0].total : 0;
  }

  private async countDresses(branchIds?: string[] | null): Promise<number> {
    if (branchIds && branchIds.length > 0) {
      let total = 0;
      for (const branchId of branchIds) {
        total += await dressRepository.countByBranch(branchId);
      }
      return total;
    }
    return await DressModel.countDocuments({}).exec();
  }

  private async countCustomers(): Promise<number> {
    const CustomerModel = (await import('@/models')).CustomerModel;
    return await CustomerModel.countDocuments({}).exec();
  }
}

export const dashboardService = new DashboardService();




