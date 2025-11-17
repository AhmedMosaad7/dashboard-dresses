/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Pagination } from "./pagination";

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  limit?: number;
  onLimitChange?: (limit: number) => void;
  total?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  isLoading?: boolean;
  emptyMessage?: string;
  mobileCardRender?: (item: T) => React.ReactNode;
}

export function DataTable<T extends { _id: string }>({
  data,
  columns,
  page = 1,
  totalPages = 1,
  onPageChange,
  limit = 10,
  onLimitChange,
  total = 0,
  hasNext,
  hasPrev,
  isLoading,
  emptyMessage = "No data available",
  mobileCardRender,
}: DataTableProps<T>) {
  const canGoPrev = hasPrev === undefined ? page > 1 : !!hasPrev;
  const canGoNext = hasNext === undefined ? page < (totalPages || Number.MAX_SAFE_INTEGER) : !!hasNext;

  const goToPage = (nextPage: number) => {
    if (isLoading) return;
    const bounded = totalPages ? Math.max(1, Math.min(nextPage, totalPages)) : Math.max(1, nextPage);
    if (bounded !== page) {
      onPageChange?.(bounded);
    }
  };
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="block">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((col) => (
                  <TableHead key={col.key} className={col.className}>
                    {col.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  {columns.map((col) => (
                    <TableCell key={col.key}>
                      <div className="h-4 bg-muted animate-pulse rounded" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="hidden space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-card p-4 rounded-lg border">
              <div className="h-4 bg-muted animate-pulse rounded mb-2" />
              <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="block rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key} className={col.className}>
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={item._id}>
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    className={cn(
                      col.className,
                      col.hideOnMobile && "hidden table-cell"
                    )}
                  >
                    {col.render
                      ? col.render(item)
                      : (item as any)[col.key]?.toString() || "-"}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      {mobileCardRender && (
        <div className="hidden space-y-3">
          {data.map((item) => (
            <div
              key={item._id}
              className="bg-card p-4 rounded-lg border hover:border-brand-hot/30 transition-colors"
            >
              {mobileCardRender(item)}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <Pagination page={page} totalPages={totalPages} total={total} limit={limit} onLimitChange={onLimitChange} goToPage={goToPage} canGoPrev={canGoPrev} canGoNext={canGoNext} />
    </div>
  );
}

