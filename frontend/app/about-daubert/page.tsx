import { BookOpenCheck, CheckCircle2, FlaskConical, Scale, ShieldCheck } from "lucide-react";

import { SiteShell } from "@/components/layout/site-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const factors = [
  {
    title: "Testability",
    icon: FlaskConical,
    copy: "Whether the method can be tested, falsified, and repeated against known outcomes.",
    dimensions: "Testability, methodological clarity, reproducibility"
  },
  {
    title: "Peer Review / Publication",
    icon: BookOpenCheck,
    copy: "Whether the method or its relevant validation has been exposed to independent scientific review.",
    dimensions: "Peer review support, scientific validity"
  },
  {
    title: "Known Error Rates",
    icon: CheckCircle2,
    copy: "Whether false positive, false negative, interval, and comparable-condition performance are disclosed.",
    dimensions: "Error-rate disclosure, confidence calibration"
  },
  {
    title: "Standards & Controls",
    icon: ShieldCheck,
    copy: "Whether the system uses documented protocols, versioning, audit logs, thresholds, and quality controls.",
    dimensions: "Transparency, reproducibility, methodological clarity"
  },
  {
    title: "General Scientific Acceptance",
    icon: Scale,
    copy: "Whether the method has support across the relevant scientific community and known limitations are acknowledged.",
    dimensions: "Scientific validity, peer review support, bias risk control"
  }
];

export default function AboutDaubertPage() {
  return (
    <SiteShell>
      <div className="max-w-4xl">
        <p className="small-caps text-[11px] font-semibold text-accent">Legal foundation</p>
        <h1 className="mt-3 text-4xl font-semibold">Operationalizing Daubert for forensic AI evidence</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          VeriDict translates the Daubert reliability inquiry into auditable dimensions that can be applied to outputs from existing forensic AI systems. The platform evaluates the explanation and foundation; it does not infer guilt, identify suspects, or generate forensic conclusions from raw evidence.
        </p>
      </div>

      <section className="mt-7 grid gap-4 lg:grid-cols-2">
        {factors.map((factor) => {
          const Icon = factor.icon;
          return (
            <Card key={factor.title}>
              <CardContent>
                <Icon className="text-accent" size={23} />
                <h2 className="mt-4 text-xl font-semibold">{factor.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{factor.copy}</p>
                <p className="mt-4 rounded-md border bg-muted p-3 text-sm">{factor.dimensions}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Evaluation Boundary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>Inputs are model conclusions, confidence scores, explanation text, metadata, evidence references, and statistical claims from external forensic AI systems.</p>
            <p>Outputs are admissibility risk analyses, scoring breakdowns, readability findings, cross-examination vulnerabilities, and judicial-style reports.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Excluded Uses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>No new forensic models are trained. No raw crime-scene evidence is classified. No facial recognition surveillance or crime prediction workflows are implemented.</p>
            <p>The system is designed as an audit layer for legal researchers, attorneys, courts, forensic analysts, AI ethics researchers, and policy teams.</p>
          </CardContent>
        </Card>
      </section>
    </SiteShell>
  );
}
