import type { HTMLAttributes } from "react";

import { cn, riskClass } from "@/lib/utils";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "risk";
  risk?: string;
};

export function Badge({ className, tone = "neutral", risk, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "small-caps inline-flex items-center rounded-sm border px-2 py-1 text-[10px] font-semibold",
        tone === "risk" && risk ? riskClass(risk) : "border-border bg-muted text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}
