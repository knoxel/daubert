import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  tone?: string;
};

export function MetricCard({ label, value, detail, icon, tone }: MetricCardProps) {
  return (
    <Card>
      <CardContent className="flex min-h-32 items-start justify-between gap-4">
        <div>
          <p className="small-caps text-[11px] text-muted-foreground">{label}</p>
          <p className={cn("mt-2 text-3xl font-semibold tabular-nums", tone)}>{value}</p>
          <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
        </div>
        <div className="rounded-sm border bg-muted p-2 text-primary">{icon}</div>
      </CardContent>
    </Card>
  );
}
