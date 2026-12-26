import { cn } from "@/lib/utils";
import { formatStatus } from "@/lib/formatters";

const statusStyleMap: Record<string, string> = {
  // Request statuses
  REQUESTED:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  APPROVED:
    "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  REJECTED:
    "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-300",
  SCHEDULED:
    "border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  COLLECTED:
    "border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  AWAITING_PAYMENT:
    "border-orange-500/20 bg-orange-500/10 text-orange-700 dark:text-orange-300",
  PAID:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  COMPLETED:
    "border-green-500/20 bg-green-500/10 text-green-700 dark:text-green-300",
  CANCELLED:
    "border-slate-500/20 bg-slate-500/10 text-slate-600 dark:text-slate-300",
  // Payment statuses
  UNPAID:
    "border-slate-500/20 bg-slate-500/10 text-slate-600 dark:text-slate-300",
  PENDING:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  FAILED:
    "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-300",
  REFUNDED:
    "border-purple-500/20 bg-purple-500/10 text-purple-700 dark:text-purple-300",
  // Processing statuses
  PROCESSED:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  // Active / Inactive
  ACTIVE:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  INACTIVE:
    "border-slate-500/20 bg-slate-500/10 text-slate-600 dark:text-slate-300",
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = status.toUpperCase();
  const styles =
    statusStyleMap[key] ??
    "border-border bg-muted text-muted-foreground";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        styles,
        className
      )}
    >
      {label ?? formatStatus(status)}
    </span>
  );
}

export default StatusBadge;
