export interface DashboardStats {
  totalRevenue: number;
  activeRentals: number;
  totalDresses: number;
  totalCustomers: number;
  revenue?: {
    total: number;
    thisMonth: number;
    lastMonth: number;
  };
  availableDresses?: number;
  upcomingReturns?: {
    count: number;
    rentals: Array<{
      _id: string;
      dressName: string;
      customerName: string;
      endDate: Date;
    }>;
  };
}

export interface RevenueByOwner {
  dressOwner: string;
  totalRevenue: number;
  rentalsCount: number;
  dresses: Array<{
    dressId: string;
    dressName: string;
    revenue: number;
    rentalsCount: number;
  }>;
}

export interface DashboardFilters {
  branchId?: string;
  startDate?: string;
  endDate?: string;
}





