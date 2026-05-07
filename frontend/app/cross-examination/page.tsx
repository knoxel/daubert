import { Gavel, MessageSquare, ShieldAlert } from "lucide-react";

import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { getPrimaryEvaluation } from "@/lib/api";

export default async function CrossExaminationPage() {
  const evaluation = await getPrimaryEvaluation();

  return (
    <SiteShell>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="small-caps text-[11px] font-semibold text-accent">Cross-examination simulator</p>
          <h1 className="mt-2 text-4xl font-semibold">Stress-test the expert foundation</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
            The simulator generates methodological challenges, reproducibility questions, uncertainty probes, and reliability attacks that opposing counsel may use at a Daubert hearing.
          </p>
        </div>
        <Badge tone="risk" risk={evaluation.crossExamination.challengeLikelihood}>
          {evaluation.crossExamination.challengeLikelihood} challenge likelihood
        </Badge>
      </div>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <MetricCard detail="Under adversarial questioning" icon={<Gavel size={20} />} label="Resilience" value={`${evaluation.crossExamination.resilienceScore}/10`} />
        <MetricCard detail="Courtroom-style challenges" icon={<MessageSquare size={20} />} label="Question Set" value={`${evaluation.crossExamination.generatedQuestions.length}`} />
        <MetricCard detail="Detected weak points" icon={<ShieldAlert size={20} />} label="Vulnerabilities" value={`${evaluation.crossExamination.vulnerableReasoningPoints.length}`} />
      </section>

      <section className="mt-6 grid gap-4">
        {evaluation.crossExamination.generatedQuestions.map((item) => (
          <Card key={item.question}>
            <CardContent>
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div>
                  <Badge tone="risk" risk={item.vulnerability}>
                    {item.vulnerability}
                  </Badge>
                  <h2 className="mt-3 text-xl font-semibold">{item.question}</h2>
                  <p className="small-caps mt-2 text-[10px] text-muted-foreground">{item.purpose}</p>
                </div>
                <p className="max-w-xl rounded-md border bg-muted p-3 text-sm leading-6">{item.expectedSupport}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Vulnerable Reasoning Points</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {evaluation.crossExamination.vulnerableReasoningPoints.map((point) => (
              <p className="rounded-md border bg-muted p-3 text-sm leading-6" key={point}>
                {point}
              </p>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Weak Response Patterns</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {evaluation.crossExamination.weakResponses.map((response) => (
              <p className="rounded-md border bg-muted p-3 text-sm leading-6" key={response}>
                {response}
              </p>
            ))}
          </CardContent>
        </Card>
      </section>
    </SiteShell>
  );
}
