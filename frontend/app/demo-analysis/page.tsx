import { FileText, ShieldAlert } from "lucide-react";

import { DimensionBars } from "@/components/charts/dimension-bars";
import { ScoreGauge } from "@/components/charts/score-gauge";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getEvaluations } from "@/lib/api";
import { compactScore, scoreTone } from "@/lib/utils";

export default async function DemoAnalysisPage() {
  const evaluations = await getEvaluations();
  const primary = evaluations[0];

  return (
    <SiteShell>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="small-caps text-[11px] font-semibold text-accent">Reference forensic AI records</p>
          <h1 className="mt-2 text-4xl font-semibold">Courtroom-oriented sample cases</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
            Sample reports demonstrate how VeriDict evaluates existing AI outputs across fingerprints, bloodstains, ballistics, DNA probability, and wound classification without generating new forensic conclusions.
          </p>
        </div>
        <Badge>{evaluations.length} bundled cases</Badge>
      </div>

      <section className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle>Lead Reference Record</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreGauge label="Admissibility" score={primary.admissibilityScore} />
            <div className="mt-4 space-y-3">
              <h2 className="text-lg font-semibold">{primary.title}</h2>
              <p className="text-sm text-muted-foreground">{primary.admissibilityLikelihood}</p>
              <Badge tone="risk" risk={primary.legalRiskLevel}>
                {primary.legalRiskLevel} risk
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Daubert Scoring Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <DimensionBars dimensions={primary.dimensions} />
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        {evaluations.map((evaluation) => (
          <Card key={evaluation.caseId}>
            <CardContent className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{evaluation.forensicType}</p>
                  <h2 className="mt-1 text-lg font-semibold">{evaluation.title}</h2>
                </div>
                <span className={`text-3xl font-semibold ${scoreTone(evaluation.admissibilityScore)}`}>
                  {compactScore(evaluation.admissibilityScore)}
                </span>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{evaluation.recommendation}</p>
              <div className="flex flex-wrap gap-2">
                <Badge tone="risk" risk={evaluation.legalRiskLevel}>
                  {evaluation.legalRiskLevel}
                </Badge>
                <Badge>{evaluation.sourceModel}</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border p-3">
                  <FileText className="text-accent" size={18} />
                  <p className="mt-2 text-sm text-muted-foreground">Explainability</p>
                  <p className="text-xl font-semibold">{evaluation.explainability.score}/10</p>
                </div>
                <div className="rounded-md border p-3">
                  <ShieldAlert className="text-caution" size={18} />
                  <p className="mt-2 text-sm text-muted-foreground">Cross-exam resilience</p>
                  <p className="text-xl font-semibold">{evaluation.crossExamination.resilienceScore}/10</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </SiteShell>
  );
}
