"use client";

import { useState, useMemo } from "react";
import { useDashboardStats, useRevenueData } from "@/lib/api/hooks/dashboard.hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/loading-spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DollarSign, Shirt, Users, Calendar, Filter, X } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useBranches } from "@/lib/api/hooks/branches.hooks";
import { Currency } from "@/lib/utils";

type PeriodType = 'today' | 'yesterday' | 'week' | 'month' | 'quarter' | 'year' | 'custom' | '';

export default function DashboardPage() {
  const [selectedBranch, setSelectedBranch] = useState<string>("");
  const [groupBy, setGroupBy] = useState<"day" | "week" | "month">("day");
  const [period, setPeriod] = useState<PeriodType>("");
  const [customStartDate, setCustomStartDate] = useState<string>("");
  const [customEndDate, setCustomEndDate] = useState<string>("");
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);

  // Build stats params
  const statsParams = useMemo(() => {
    const params: {
      branchId?: string;
      period?: 'today' | 'yesterday' | 'week' | 'month' | 'quarter' | 'year';
      startDate?: string;
      endDate?: string;
    } = {};
    
    if (selectedBranch) params.branchId = selectedBranch;
    
    if (period === 'custom' && customStartDate && customEndDate) {
      params.startDate = customStartDate;
      params.endDate = customEndDate;
    } else if (period && period !== 'custom') {
      params.period = period;
    }
    
    return params;
  }, [selectedBranch, period, customStartDate, customEndDate]);

  // Build revenue params
  const revenueParams = useMemo(() => {
    const params: {
      branchId?: string;
      groupBy: "day" | "week" | "month";
      startDate?: string;
      endDate?: string;
    } = { groupBy };
    
    if (selectedBranch) params.branchId = selectedBranch;
    
    if (period === 'custom' && customStartDate && customEndDate) {
      params.startDate = customStartDate;
      params.endDate = customEndDate;
    }
    
    return params;
  }, [selectedBranch, groupBy, period, customStartDate, customEndDate]);

  const { data: branchesData } = useBranches({ page: 1, limit: 100 });
  const { data: statsData, isLoading: statsLoading } = useDashboardStats(statsParams);
  const { data: revenueData, isLoading: revenueLoading } = useRevenueData(revenueParams);

  const stats = statsData?.data;
  const revenue = revenueData?.data || [];

  const handlePeriodChange = (newPeriod: PeriodType) => {
    setPeriod(newPeriod);
    if (newPeriod === 'custom') {
      setShowCustomDatePicker(true);
    } else {
      setShowCustomDatePicker(false);
      setCustomStartDate("");
      setCustomEndDate("");
    }
  };

  const clearFilters = () => {
    setSelectedBranch("");
    setPeriod("");
    setCustomStartDate("");
    setCustomEndDate("");
    setShowCustomDatePicker(false);
  };

  const hasActiveFilters = selectedBranch || period;

  if (statsLoading) {
    return <LoadingSpinner />;
  }

  const statCards = [
    {
      title: "Total Revenue",
      value: `${Currency()}${stats?.totalRevenue?.toFixed(2) || "0.00"}`,
      icon: DollarSign,
      gradient: "from-brand-hot to-primary",
    },
    {
      title: "Active Rentals",
      value: stats?.activeRentals || 0,
      icon: Calendar,
      gradient: "from-brand-lavender to-secondary",
    },
    {
      title: "Total Dresses",
      value: stats?.totalDresses || 0,
      icon: Shirt,
      gradient: "from-brand-pink to-brand-lavender",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers || 0,
      icon: Users,
      gradient: "from-brand-mint to-muted",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here&apos;s what&apos;s happening with your business.
        </p>
      </div>

      {/* Filters */}
      <Card className="border-dashed">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Filter className="h-4 w-4" />
              <span>Filters</span>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-6 px-2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              )}
            </div>
            
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Branch Filter */}
              <div className="space-y-2">
                <Label htmlFor="branch" className="text-xs text-muted-foreground">Branch</Label>
                <select
                  id="branch"
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">All Branches</option>
                  {branchesData?.data?.map((branch) => (
                    <option key={branch._id} value={branch._id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Period Filter */}
              <div className="space-y-2">
                <Label htmlFor="period" className="text-xs text-muted-foreground">Time Period</Label>
                <select
                  id="period"
                  value={period}
                  onChange={(e) => handlePeriodChange(e.target.value as PeriodType)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">All Time</option>
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 30 Days</option>
                  <option value="quarter">Last 3 Months</option>
                  <option value="year">Last Year</option>
                  <option value="custom">Custom Range</option>
                </select>
              </div>

              {/* Chart Grouping */}
              <div className="space-y-2">
                <Label htmlFor="groupBy" className="text-xs text-muted-foreground">Chart Grouping</Label>
                <select
                  id="groupBy"
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as "day" | "week" | "month")}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="day">Daily</option>
                  <option value="week">Weekly</option>
                  <option value="month">Monthly</option>
                </select>
              </div>
            </div>

            {/* Custom Date Range */}
            {showCustomDatePicker && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2 border-t">
                <div className="space-y-2">
                  <Label htmlFor="startDate" className="text-xs text-muted-foreground">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate" className="text-xs text-muted-foreground">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div
                  className={`p-2 rounded-lg bg-gradient-to-br ${stat.gradient}`}
                >
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {revenueLoading ? (
            <LoadingSpinner />
          ) : revenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenue}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF4DA6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FF4DA6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6D7F8" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  stroke="#313244"
                />
                <YAxis tick={{ fontSize: 12 }} stroke="#313244" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFBFE",
                    border: "1px solid #F8D7E6",
                    borderRadius: "8px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#FF4DA6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No revenue data available
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}




