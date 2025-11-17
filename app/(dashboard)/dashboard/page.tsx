"use client";

import { useState } from "react";
import { useDashboardStats, useRevenueData } from "@/lib/api/hooks/dashboard.hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/loading-spinner";
import { DollarSign, Shirt, Users, Calendar } from "lucide-react";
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

export default function DashboardPage() {
  const [selectedBranch, setSelectedBranch] = useState<string>("");
  const [groupBy, setGroupBy] = useState<"day" | "week" | "month">("day");

  const { data: branchesData } = useBranches({ page: 1, limit: 100 });
  const { data: statsData, isLoading: statsLoading } = useDashboardStats({
    branchId: selectedBranch || undefined,
  });
  const { data: revenueData, isLoading: revenueLoading } = useRevenueData({
    groupBy,
    branchId: selectedBranch || undefined,
  });

  const stats = statsData?.data;
  const revenue = revenueData?.data || [];

  if (statsLoading) {
    return <LoadingSpinner />;
  }

  const statCards = [
    {
      title: "Total Revenue",
      value: `$${stats?.totalRevenue?.toFixed(2) || "0.00"}`,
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
      <div className="flex gap-4 flex-wrap">
        <select
          value={selectedBranch}
          onChange={(e) => setSelectedBranch(e.target.value)}
          className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Branches</option>
          {branchesData?.data?.map((branch) => (
            <option key={branch._id} value={branch._id}>
              {branch.name}
            </option>
          ))}
        </select>

        <select
          value={groupBy}
          onChange={(e) => setGroupBy(e.target.value as "day" | "week" | "month")}
          className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="day">Daily</option>
          <option value="week">Weekly</option>
          <option value="month">Monthly</option>
        </select>
      </div>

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




