import { BarChart3, FileWarning, Gauge, Layers3 } from "lucide-react";

import { DimensionBars } from "@/components/charts/dimension-bars";
import { RiskTrendChart } from "@/components/charts/risk-trend-chart";
import { SiteShell } from "@/components/layout/site-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { getAnalytics, getEvaluations } from "@/lib/api";
import { compactScore, scoreTone } from "@/lib/utils";

export default async function AnalyticsPage() {
  const [analytics, evaluations] = await Promise.all([getAnalytics(), getEvaluations()]);
  const averageDimensions = evaluations[0].dimensions.map((dimension) => ({
    ...dimension,
    score: analytics.dimensionAverages[dimension.key] ?? dimension.score
  }));

  return (
    <SiteShell>
      <div>
        <p className="small-caps text-[11px] font-semibold text-accent">Research corpus</p>
        <h1 className="mt-2 text-4xl font-semibold">Reliability patterns across forensic AI reports</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          Aggregate trends show which disclosure categories create recurring Daubert risk across forensic AI report types.
        </p>
      </div>

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        <MetricCard detail="Total evaluations" icon={<Layers3 size={20} />} label="Cases" value={`${analytics.totalCases}`} />
        <MetricCard detail="Mean admissibility" icon={<Gauge size={20} />} label="Avg. Score" tone={scoreTone(analytics.averageAdmissibilityScore)} value={compactScore(analytics.averageAdmissibilityScore)} />
        <MetricCard detail="Mean explanation score" icon={<BarChart3 size={20} />} label="Explainability" value={`${analytics.averageExplainabilityScore}/10`} />
        <MetricCard detail="High or critical cases" icon={<FileWarning size={20} />} label="Risk Cases" value={`${analytics.highRiskCases}`} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Admissibility Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <RiskTrendChart analytics={analytics} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Forensic Type Mix</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(analytics.forensicTypeBreakdown).map(([label, count]) => (
              <div className="flex items-center justify-between rounded-md border p-3" key={label}>
                <span className="text-sm">{label}</span>
                <span className="text-lg font-semibold">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Average Dimension Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <DimensionBars dimensions={averageDimensions} />
          </CardContent>
        </Card>
      </section>
    </SiteShell>
  );
}
