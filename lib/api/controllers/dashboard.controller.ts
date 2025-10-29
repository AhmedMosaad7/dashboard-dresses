import { dashboardService } from '../services/dashboard.service';

export class DashboardController {
  async getStats(branchIds?: string[] | null) {
    return await dashboardService.getStats(branchIds);
  }

  async getRevenueByOwner(branchIds?: string[] | null) {
    return await dashboardService.getRevenueByOwner(branchIds);
  }
}

export const dashboardController = new DashboardController();

