import { CheckCircle2, FileText, Link2, MessageSquareWarning } from "lucide-react";

import { ExplainabilityHeatmap } from "@/components/charts/explainability-heatmap";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { getPrimaryEvaluation } from "@/lib/api";

export default async function ExplainabilityPage() {
  const evaluation = await getPrimaryEvaluation();

  return (
    <SiteShell>
      <div>
        <p className="small-caps text-[11px] font-semibold text-accent">Explainability analyzer</p>
        <h1 className="mt-2 text-4xl font-semibold">Can the court follow the reasoning?</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          The analyzer maps the report reasoning structure, identifies unsupported conclusions, highlights ambiguity, and evaluates whether uncertainty is disclosed in legally intelligible terms.
        </p>
      </div>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <MetricCard detail="Composite reasoning score" icon={<FileText size={20} />} label="Explainability" value={`${evaluation.explainability.score}/10`} />
        <MetricCard detail="Evidence-linked explanation" icon={<Link2 size={20} />} label="Traceability" value={`${evaluation.explainability.evidenceTraceability}/10`} />
        <MetricCard detail="Confidence and limitations" icon={<MessageSquareWarning size={20} />} label="Uncertainty" value={`${evaluation.explainability.uncertaintyDisclosure}/10`} />
      </section>

      <section className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Reasoning Structure Map</CardTitle>
          </CardHeader>
          <CardContent>
            <ExplainabilityHeatmap assessment={evaluation.explainability} />
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Missing or Weak Reasoning</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {evaluation.explainability.missingReasoningSteps.length > 0 ? (
              evaluation.explainability.missingReasoningSteps.map((item) => (
                <p className="rounded-md border bg-muted p-3 text-sm leading-6" key={item}>
                  {item}
                </p>
              ))
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="text-success" size={18} /> No material missing reasoning steps detected.
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Evidence Traceability</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {["Region-level evidence", "Statistical support", "Method sequence", "Limitation disclosure"].map((item, index) => (
              <div className="flex items-center justify-between rounded-md border p-3" key={item}>
                <span className="text-sm">{item}</span>
                <Badge>{evaluation.dimensions[index + 1]?.score.toFixed(1) ?? "7.0"}/10</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Courtroom Readability Rewrite</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-7 text-muted-foreground">{evaluation.readability.simplifiedExplanation}</p>
          </CardContent>
        </Card>
      </section>
    </SiteShell>
  );
}
