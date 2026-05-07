"use client";

import { AlertCircle, CheckCircle2, FileJson, SendHorizontal } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockCases, mockEvaluations } from "@/lib/mock-data";
import type { EvaluationResult, ForensicCaseInput } from "@/lib/types";
import { compactScore, scoreTone } from "@/lib/utils";

const sample = JSON.stringify(mockCases[0], null, 2);

export function EvidenceUploadForm() {
  const [raw, setRaw] = useState(sample);
  const [result, setResult] = useState<EvaluationResult | null>(mockEvaluations[0]);
  const [error, setError] = useState<string | null>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const parsed = useMemo(() => {
    try {
      return JSON.parse(raw) as ForensicCaseInput;
    } catch {
      return null;
    }
  }, [raw]);

  async function evaluate() {
    setError(null);
    if (!parsed) {
      setError("JSON could not be parsed.");
      return;
    }

    if (apiUrl) {
      try {
        const response = await fetch(`${apiUrl}/api/evaluate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed)
        });
        if (!response.ok) throw new Error("API evaluation failed");
        setResult((await response.json()) as EvaluationResult);
        return;
      } catch {
        setError("API evaluation failed; showing local demo approximation.");
      }
    }

    const local =
      mockEvaluations.find((evaluation) => evaluation.caseId === parsed.id) ??
      mockEvaluations.find((evaluation) => evaluation.forensicType === parsed.forensicType) ??
      mockEvaluations[0];
    setResult(local);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileJson className="text-accent" size={19} /> Structured Evidence Record
          </CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            className="focus-ring min-h-[520px] w-full resize-y rounded-sm border bg-background p-4 font-mono text-sm leading-6"
            onChange={(event) => setRaw(event.target.value)}
            spellCheck={false}
            value={raw}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              {parsed ? <CheckCircle2 className="text-success" size={18} /> : <AlertCircle className="text-danger" size={18} />}
              <span className="text-muted-foreground">{parsed ? "Structured forensic AI report detected" : "Invalid structured report"}</span>
            </div>
            <Button onClick={evaluate} type="button">
              Evaluate <SendHorizontal size={17} />
            </Button>
          </div>
          {error ? <p className="mt-3 rounded-md border border-danger/30 bg-danger/10 p-3 text-sm text-danger">{error}</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daubert Evaluation Preview</CardTitle>
        </CardHeader>
        <CardContent>
          {result ? (
            <div className="space-y-5">
              <div>
                <p className="text-sm text-muted-foreground">{result.forensicType}</p>
                <h2 className="mt-1 text-2xl font-semibold">{result.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{result.recommendation}</p>
              </div>
              <div className="rounded-sm border bg-muted/50 p-5">
                <p className="small-caps text-[11px] text-muted-foreground">Admissibility score</p>
                <p className={`mt-2 text-5xl font-semibold tabular-nums ${scoreTone(result.admissibilityScore)}`}>{compactScore(result.admissibilityScore)}</p>
                <Badge className="mt-4" tone="risk" risk={result.legalRiskLevel}>
                  {result.legalRiskLevel} risk
                </Badge>
              </div>
              <div className="space-y-3">
                {result.dimensions.slice(0, 5).map((dimension) => (
                  <div className="rounded-sm border p-3" key={dimension.key}>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm font-medium">{dimension.label}</span>
                      <span className="font-semibold">{dimension.score}/10</span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{dimension.rationale}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No evaluation selected.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
