import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconClassName: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName,
}: StatCardProps) {
  return (
    <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">
              {title}
            </p>
            <p className="mt-3 text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              {value}
            </p>
          </div>

          <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}>
            <Icon className="size-5" />
          </span>
        </div>

        <div className="mt-4 flex items-center gap-1.5 border-t border-border/70 pt-3">
          <ArrowUpRight className="size-3.5 text-muted-foreground" />
          <p className="text-[11px] text-muted-foreground">
            {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
