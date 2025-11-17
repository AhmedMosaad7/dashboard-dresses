import { useQuery } from "@tanstack/react-query";
import { getDashboardStats, getRevenueData, DashboardStatsParams, RevenueParams } from "../client/dashboard.api";

export function useDashboardStats(params?: DashboardStatsParams) {
  return useQuery({
    queryKey: ["dashboard", "stats", params],
    queryFn: () => getDashboardStats(params),
    staleTime: 30000,
  });
}

export function useRevenueData(params?: RevenueParams) {
  return useQuery({
    queryKey: ["dashboard", "revenue", params],
    queryFn: () => getRevenueData(params),
    staleTime: 30000,
  });
}

