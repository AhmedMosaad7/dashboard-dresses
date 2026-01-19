/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/hooks/useSession";
import { cn } from "@/lib/cn";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/constants";
import {
  LayoutDashboard,
  Shirt,
  Tag,
  Percent,
  Users,
  Calendar,
  UserCog,
  Building2,
  Star,
} from "lucide-react";
import Image from "next/image";

const navItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    permission: PERMISSIONS.DASHBOARD_VIEW_BRANCH,
  },
  {
    title: "Dresses",
    href: "/dresses",
    icon: Shirt,
    permission: PERMISSIONS.DRESSES_READ,
  },
  {
    title: "Categories",
    href: "/categories",
    icon: Tag,
    permission: PERMISSIONS.CATEGORIES_READ,
  },
  {
    title: "Discounts",
    href: "/discounts",
    icon: Percent,
    permission: PERMISSIONS.DISCOUNTS_READ,
  },
  {
    title: "Customers",
    href: "/customers",
    icon: Users,
    permission: PERMISSIONS.CUSTOMERS_READ,
  },
  {
    title: "Rentals",
    href: "/rentals",
    icon: Calendar,
    permission: PERMISSIONS.RENTALS_READ,
  },
  {
    title: "Reviews",
    href: "/reviews",
    icon: Star,
    permission: PERMISSIONS.RENTALS_READ, // Using rentals permission for now
  },
  {
    title: "Users",
    href: "/users",
    icon: UserCog,
    permission: PERMISSIONS.USERS_READ,
  },
  {
    title: "Branches",
    href: "/branches",
    icon: Building2,
    permission: PERMISSIONS.BRANCHES_READ,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  // Prevent hydration mismatch - only filter on client side
  const isClient = typeof window !== 'undefined';
  const visibleItems = isClient
    ? navItems.filter((item) => hasPermission(userRole as any, item.permission))
    : navItems; // Show all items during SSR to prevent mismatch

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-50 bg-card/80 backdrop-blur-sm border-r border-border">
      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="flex items-center justify-center bg-gradient-to-r from-brand-pink to-brand-lavender">
          {/* <h1 className="text-xl font-bold text-brand-ink">
            Dress Rental
          </h1> */}
          <Image src="/MennaLogo2.svg" alt="Dress Rental" className="w-full h-full object-contain" width={200} height={100} />
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-gradient-to-r from-brand-hot/20 to-primary/20 text-brand-hot border border-brand-hot/30"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}













