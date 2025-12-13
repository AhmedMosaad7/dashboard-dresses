/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api/client/http";
import { apiEndpoints } from "./endpoints";
import { DashboardStats, RevenueByOwner } from "@/types/dashboard.type";
import { PaginatedResponse } from "./categories.api";

export interface DashboardStatsParams {
  branchId?: string;
  startDate?: string;
  endDate?: string;
  period?: 'today' | 'yesterday' | 'week' | 'month' | 'quarter' | 'year';
}

export interface RevenueParams {
  branchId?: string;
  startDate?: string;
  endDate?: string;
  groupBy?: "day" | "week" | "month";
}

export const getDashboardStats = async (
  params?: DashboardStatsParams
): Promise<{ success: boolean; data: DashboardStats }> => {
  const queryParams: Record<string, any> = {};

  if (params?.branchId) queryParams.branchId = params.branchId;
  if (params?.startDate) queryParams.startDate = params.startDate;
  if (params?.endDate) queryParams.endDate = params.endDate;
  if (params?.period) queryParams.period = params.period;

  return api.get(
    apiEndpoints.dashboard.stats,
    queryParams,
  );
};

export const getRevenueData = async (
  params?: RevenueParams
): Promise<PaginatedResponse<RevenueByOwner>> => {
  const queryParams: Record<string, any> = {};

  if (params?.branchId) queryParams.branchId = params.branchId;
  if (params?.startDate) queryParams.startDate = params.startDate;
  if (params?.endDate) queryParams.endDate = params.endDate;
  if (params?.groupBy) queryParams.groupBy = params.groupBy;

  return api.get<PaginatedResponse<RevenueByOwner>>(
    apiEndpoints.dashboard.revenue,
    queryParams,
  );
};

