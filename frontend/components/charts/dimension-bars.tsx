"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { DimensionScore } from "@/lib/types";

export function DimensionBars({ dimensions }: { dimensions: DimensionScore[] }) {
  const data = dimensions.map((dimension) => ({
    label: dimension.label,
    score: dimension.score
  }));

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer height="100%" width="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 18, right: 18 }}>
          <CartesianGrid horizontal={false} stroke="hsl(var(--border))" />
          <XAxis domain={[0, 10]} stroke="hsl(var(--muted-foreground))" type="number" />
          <YAxis dataKey="label" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} type="category" width={130} />
          <Tooltip
            contentStyle={{
              background: "hsl(var(--panel))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 6,
              color: "hsl(var(--foreground))"
            }}
          />
          <Bar dataKey="score" fill="hsl(var(--accent))" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
