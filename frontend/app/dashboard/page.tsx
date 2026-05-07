import { AlertTriangle, FileSearch, Gauge, ShieldCheck } from "lucide-react";

import { DimensionBars } from "@/components/charts/dimension-bars";
import { RadarScoreChart } from "@/components/charts/radar-score-chart";
import { ScoreGauge } from "@/components/charts/score-gauge";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { getPrimaryEvaluation } from "@/lib/api";
import { compactScore, scoreTone } from "@/lib/utils";

export default async function DashboardPage() {
  const evaluation = await getPrimaryEvaluation();

  return (
    <SiteShell>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="small-caps text-[11px] font-semibold text-accent">Daubert scoring docket</p>
          <h1 className="mt-2 text-4xl font-semibold">{evaluation.title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{evaluation.admissibilityLikelihood}</p>
        </div>
        <Badge tone="risk" risk={evaluation.legalRiskLevel}>
          {evaluation.legalRiskLevel} admissibility risk
        </Badge>
      </div>

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        <MetricCard detail="Daubert weighted record score" icon={<Gauge size={20} />} label="Admissibility" tone={scoreTone(evaluation.admissibilityScore)} value={compactScore(evaluation.admissibilityScore)} />
        <MetricCard detail="Foundation and traceability" icon={<FileSearch size={20} />} label="Explainability" value={`${evaluation.explainability.score}/10`} />
        <MetricCard detail="Judge-facing clarity" icon={<ShieldCheck size={20} />} label="Readability" value={`${evaluation.readability.score}/10`} />
        <MetricCard detail="Adversarial review" icon={<AlertTriangle size={20} />} label="Challenge Risk" value={evaluation.crossExamination.challengeLikelihood} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <Card>
          <CardHeader>
            <CardTitle>Admissibility Determination</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreGauge label="Overall score" score={evaluation.admissibilityScore} />
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{evaluation.courtroomReadiness}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Daubert Factor Dimensions</CardTitle>
          </CardHeader>
          <CardContent>
            <DimensionBars dimensions={evaluation.dimensions} />
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Judicial Scoring Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <RadarScoreChart dimensions={evaluation.dimensions} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Structured Legal Findings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {evaluation.legalConcerns.concat(evaluation.reproducibilityConcerns).slice(0, 6).map((concern) => (
              <p className="rounded-md border bg-muted p-3 text-sm leading-6" key={concern}>
                {concern}
              </p>
            ))}
          </CardContent>
        </Card>
      </section>
    </SiteShell>
  );
}
