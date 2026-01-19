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
  X,
} from "lucide-react";
import { useEffect } from "react";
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
    permission: PERMISSIONS.RENTALS_READ,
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

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  // Prevent hydration mismatch - only filter on client side
  const isClient = typeof window !== 'undefined';
  const visibleItems = isClient
    ? navItems.filter((item) => hasPermission(userRole as any, item.permission))
    : navItems; // Show all items during SSR to prevent mismatch

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-50 md:hidden"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 left-0 w-64 bg-card border-r border-border z-50 md:hidden">
        <div className="flex items-center justify-between w-full bg-gradient-to-r from-brand-pink to-brand-lavender">
          <Image src="/MennaLogo2.svg" alt="Dress Rental" className="w-full h-full object-contain" width={200} height={100} />          
        </div>
        <nav className="px-3 py-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 min-h-[44px]",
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
    </>
  );
}













