import { Download, FileCheck2, Printer } from "lucide-react";

import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { getPrimaryEvaluation } from "@/lib/api";

export default async function ReportPage() {
  const evaluation = await getPrimaryEvaluation();

  return (
    <SiteShell>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="small-caps text-[11px] font-semibold text-accent">Admissibility report</p>
          <h1 className="mt-2 text-4xl font-semibold">Judicial-style memorandum</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{evaluation.recommendation}</p>
        </div>
        <div className="flex gap-2">
          <LinkButton href="/dashboard" variant="outline">
            <Printer size={17} /> Scoring Docket
          </LinkButton>
          <LinkButton href="/demo-analysis" variant="secondary">
            <Download size={17} /> Reference Cases
          </LinkButton>
        </div>
      </div>

      <section className="mt-6 grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
            <CardTitle>Record Header</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Case</span>
                <span className="text-right font-medium">{evaluation.title}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Forensic Type</span>
                <span className="font-medium">{evaluation.forensicType}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Source Model</span>
                <span className="font-medium">{evaluation.sourceModel}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Legal Risk</span>
                <Badge tone="risk" risk={evaluation.legalRiskLevel}>
                  {evaluation.legalRiskLevel}
                </Badge>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
            <CardTitle>Foundation Gaps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {evaluation.suggestedImprovements.map((item) => (
                <p className="rounded-md border bg-muted p-3 text-sm leading-6" key={item}>
                  {item}
                </p>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck2 className="text-accent" size={19} /> VeriDict Memorandum
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="document-paper max-h-[760px] overflow-auto whitespace-pre-wrap rounded-sm border px-8 py-7 font-serif text-[15px] leading-8 text-foreground">
              {evaluation.judicialReport}
            </pre>
          </CardContent>
        </Card>
      </section>
    </SiteShell>
  );
}
