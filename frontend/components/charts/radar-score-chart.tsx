"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";

import type { DimensionScore } from "@/lib/types";

export function RadarScoreChart({ dimensions }: { dimensions: DimensionScore[] }) {
  const data = dimensions.map((dimension) => ({
    subject: dimension.label.replace(" ", "\n"),
    score: dimension.score,
    fullMark: 10
  }));

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer height="100%" width="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="hsl(var(--border))" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
          <Radar dataKey="score" fill="hsl(var(--accent))" fillOpacity={0.24} stroke="hsl(var(--accent))" strokeWidth={2} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
