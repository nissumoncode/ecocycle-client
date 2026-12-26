"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({
  pagination,
  onPageChange,
  disabled = false,
}: PaginationProps) {
  const { page, totalPages, total, limit } = pagination;
  if (totalPages <= 1 && total <= limit) {
    return (
      <p className="text-center text-xs text-muted-foreground">
        Showing {total} record{total === 1 ? "" : "s"}
      </p>
    );
  }

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Showing <span className="font-semibold text-heading">{start}</span> to{" "}
        <span className="font-semibold text-heading">{end}</span> of{" "}
        <span className="font-semibold text-heading">{total}</span> results
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>

        <span className="px-2 text-xs font-medium text-muted-foreground">
          Page <span className="text-heading">{page}</span> of{" "}
          <span className="text-heading">{Math.max(1, totalPages)}</span>
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export default Pagination;
