import { NextRequest } from "next/server";
import { BaseController } from "./base.controller";
import { dashboardService } from "../services/dashboard.service";
import { getAccessibleBranches } from "@/lib/permissions";

class DashboardController extends BaseController {
  private dashboardService = dashboardService;

  constructor() {
    super();
  }

  async getStats(request: NextRequest) {
    return this.handleRequest(async () => {
      // Get user from request (attached by auth middleware)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const user = (request as any).user;
      let branchIds = getAccessibleBranches(user);

      // Get query params for filtering
      const { searchParams } = new URL(request.url);
      const branchIdFilter = searchParams.get("branchId");
      const startDate = searchParams.get("startDate") || undefined;
      const endDate = searchParams.get("endDate") || undefined;
      const period = searchParams.get("period") || undefined;

      // If a specific branch is requested and user has access to it
      if (branchIdFilter) {
        if (!branchIds || branchIds.includes(branchIdFilter)) {
          branchIds = [branchIdFilter];
        }
      }

      const stats = await this.dashboardService.getStats(branchIds, startDate, endDate, period);
      return this.success(stats, "Dashboard stats retrieved successfully");
    });
  }

  async getRevenue(request: NextRequest) {
    return this.handleRequest(async () => {
      // Get user from request (attached by auth middleware)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const user = (request as any).user;
      const branchIds = getAccessibleBranches(user);

      const { searchParams } = new URL(request.url);
      const groupBy = (searchParams.get("groupBy") || "day") as "day" | "week" | "month";
      const startDate = searchParams.get("startDate") || undefined;
      const endDate = searchParams.get("endDate") || undefined;

      const revenue = await this.dashboardService.getRevenueData(
        branchIds,
        groupBy,
        startDate,
        endDate
      );
      return this.success(revenue, "Revenue data retrieved successfully");
    });
  }
}

export const dashboardController = new DashboardController();
