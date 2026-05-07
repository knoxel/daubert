"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { AnalyticsSummary } from "@/lib/types";

export function RiskTrendChart({ analytics }: { analytics: AnalyticsSummary }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer height="100%" width="100%">
        <AreaChart data={analytics.trend}>
          <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="title" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
          <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" />
          <Tooltip
            contentStyle={{
              background: "hsl(var(--panel))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 6,
              color: "hsl(var(--foreground))"
            }}
          />
          <Area dataKey="score" fill="hsl(var(--accent) / 0.22)" stroke="hsl(var(--accent))" strokeWidth={2} type="monotone" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
