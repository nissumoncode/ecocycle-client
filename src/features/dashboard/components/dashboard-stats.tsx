import {
  ClipboardList,
  Clock3,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Wallet,
} from "lucide-react";
import StatCard from "@/components/data-display/stat-card";

const stats = [
  {
    title: "Total Requests",
    value: "—",
    description: "Your collection requests",
    icon: ClipboardList,
    iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    title: "Pending Requests",
    value: "—",
    description: "Awaiting processing",
    icon: Clock3,
    iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    title: "Scheduled Pickups",
    value: "—",
    description: "Upcoming collections",
    icon: CalendarCheck,
    iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    title: "Completed Collections",
    value: "—",
    description: "Successfully collected",
    icon: CheckCircle2,
    iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Total Waste Collected",
    value: "—",
    description: "Actual collected weight",
    icon: Scale,
    iconClassName: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  },
  {
    title: "Total Amount Paid",
    value: "—",
    description: "Successful payments",
    icon: Wallet,
    iconClassName: "bg-green-500/10 text-green-700 dark:text-green-400",
  },
];

export default function DashboardStats() {
  return (
    <section aria-label="Customer statistics">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-heading">
          Your Activity
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          An overview of your collection and payment activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>
    </section>
  );
}
