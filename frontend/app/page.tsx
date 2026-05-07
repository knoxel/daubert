import { ArrowRight, FileCheck2, Gavel, Landmark, Scale, ShieldAlert, Workflow, type LucideIcon } from "lucide-react";

import { RadarScoreChart } from "@/components/charts/radar-score-chart";
import { RiskTrendChart } from "@/components/charts/risk-trend-chart";
import { MotionPanel } from "@/components/layout/motion-panel";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { MetricCard } from "@/components/ui/metric-card";
import { getAnalytics, getPrimaryEvaluation } from "@/lib/api";
import { compactScore, scoreTone } from "@/lib/utils";

export default async function HomePage() {
  const [evaluation, analytics] = await Promise.all([getPrimaryEvaluation(), getAnalytics()]);
  const stages: Array<{ title: string; copy: string; Icon: LucideIcon }> = [
    {
      title: "Intake Record",
      copy: "Import a forensic AI report with its conclusion, confidence statement, validation claims, and supporting exhibits.",
      Icon: Landmark
    },
    {
      title: "Daubert Review",
      copy: "Score the record against testability, known error rates, reproducibility, standards, peer review, and uncertainty disclosure.",
      Icon: Scale
    },
    {
      title: "Adversarial Review",
      copy: "Generate courtroom-style questions that expose weak foundation, ambiguous reasoning, and missing reliability evidence.",
      Icon: Gavel
    },
    {
      title: "Judicial Memorandum",
      copy: "Produce a formal admissibility report with factor analysis, weaknesses, strengths, and recommended foundation testimony.",
      Icon: FileCheck2
    }
  ];

  return (
    <SiteShell>
      <section className="legal-grid rounded-md border bg-panel p-5 shadow-panel sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr]">
          <MotionPanel>
            <Badge tone="risk" risk={evaluation.legalRiskLevel}>
              {evaluation.legalRiskLevel} admissibility risk
            </Badge>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-normal sm:text-6xl">
              The trust layer between forensic AI evidence and the courtroom.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
              VeriDict does not generate forensic conclusions. It evaluates whether existing forensic AI reports explain themselves adequately, disclose uncertainty, and can withstand Daubert scrutiny before they are offered in court.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton href="/demo-analysis">
                Review Reference Cases <ArrowRight size={17} />
              </LinkButton>
              <LinkButton href="/report" variant="outline">
                View Memorandum
              </LinkButton>
            </div>
          </MotionPanel>
          <MotionPanel delay={0.08}>
            <div className="document-paper rounded-md border bg-background/88 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="small-caps text-[11px] text-muted-foreground">Active admissibility record</p>
                  <h2 className="mt-2 text-2xl font-semibold">{evaluation.title}</h2>
                </div>
                <p className={`text-4xl font-semibold tabular-nums ${scoreTone(evaluation.admissibilityScore)}`}>
                  {compactScore(evaluation.admissibilityScore)}
                </p>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {evaluation.daubertFactors.slice(0, 3).map((factor) => (
                  <div className="rounded-sm border bg-panel/92 p-3" key={factor.factor}>
                    <p className="small-caps text-[10px] text-muted-foreground">{factor.factor}</p>
                    <p className="mt-2 text-2xl font-semibold tabular-nums">{factor.score.toFixed(1)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <RiskTrendChart analytics={analytics} />
              </div>
            </div>
          </MotionPanel>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        <MetricCard detail="Bundled forensic AI records" icon={<FileCheck2 size={20} />} label="Records Audited" value={`${analytics.totalCases}`} />
        <MetricCard detail="Daubert-weighted mean" icon={<Scale size={20} />} label="Avg. Score" tone={scoreTone(analytics.averageAdmissibilityScore)} value={compactScore(analytics.averageAdmissibilityScore)} />
        <MetricCard detail="Reasoning and traceability" icon={<Workflow size={20} />} label="Explainability" value={`${analytics.averageExplainabilityScore}/10`} />
        <MetricCard detail="High or critical Daubert risk" icon={<ShieldAlert size={20} />} label="Judicial Flags" value={`${analytics.highRiskCases}`} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Daubert Compliance Engine</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {evaluation.dimensions.slice(0, 6).map((dimension) => (
              <div className="flex items-center justify-between gap-4 border-b pb-3 last:border-b-0 last:pb-0" key={dimension.key}>
                <div>
                  <p className="font-medium">{dimension.label}</p>
                  <p className="text-sm text-muted-foreground">{dimension.rationale}</p>
                </div>
                <span className="text-xl font-semibold">{dimension.score.toFixed(1)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Admissibility Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <RadarScoreChart dimensions={evaluation.dimensions} />
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        {stages.map(({ title, copy, Icon }) => (
          <Card key={title}>
            <CardContent>
              <Icon className="text-accent" size={22} />
              <h2 className="mt-4 text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </SiteShell>
  );
}
