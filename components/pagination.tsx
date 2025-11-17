import { Button } from "./ui/button";
import { Select } from "./ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onLimitChange?: (limit: number) => void;
  goToPage: (page: number) => void;
  canGoPrev: boolean;
  canGoNext: boolean;
}

export function Pagination({ page, totalPages, total, limit, onLimitChange, goToPage, canGoPrev, canGoNext }: PaginationProps) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  return (
    <div className="flex gap-3 flex-row items-center justify-between bg-card/50 p-3 sm:p-4 rounded-lg border">
      <div className="text-sm text-muted-foreground">
        {total === 0 ? (
          <span>No data to display.</span>
        ) : (
          <>
            <span className="hidden sm:inline">Showing {start}-{end} of {total} items.</span>
            <span className="sm:hidden">{start}-{end} of {total}</span>
          </>
        )}
      </div>
      <div className="flex gap-2 flex-row sm:items-center sm:gap-3">
        <div className="flex items-center gap-2">
          <Select
            aria-label="Items per page"
            value={String(limit)}
            onChange={(e) => onLimitChange?.(Number(e.target.value))}
            className="w-full sm:w-[84px]"
          >
            {[5, 10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-2 justify-between sm:justify-start">
          <Button
            aria-label="Previous page"
            variant="outline"
            size="sm"
            onClick={() => goToPage(page - 1)}
        disabled={!canGoPrev}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground hidden sm:inline">
            Page {page} of {totalPages}
          </span>
          <Button
            aria-label="Next page"
            variant="outline"
            size="sm"
            onClick={() => goToPage(page + 1)}
            disabled={!canGoNext}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}