"use client";

import { RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";

import { compactScore, scoreTone } from "@/lib/utils";

export function ScoreGauge({ score, label }: { score: number; label: string }) {
  const data = [{ name: label, value: score, fill: "hsl(var(--accent))" }];
  return (
    <div className="relative h-56 w-full">
      <ResponsiveContainer height="100%" width="100%">
        <RadialBarChart
          barSize={18}
          cx="50%"
          cy="50%"
          data={data}
          endAngle={-270}
          innerRadius="72%"
          outerRadius="92%"
          startAngle={90}
        >
          <RadialBar background={{ fill: "hsl(var(--muted))" }} cornerRadius={6} dataKey="value" />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-5xl font-semibold ${scoreTone(score)}`}>{compactScore(score)}</span>
        <span className="mt-1 text-sm text-muted-foreground">{label}</span>
      </div>
    </div>
  );
}
