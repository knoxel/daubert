import type { ExplainabilityAssessment } from "@/lib/types";
import { cn } from "@/lib/utils";

const metrics = [
  ["Completeness", "completeness"],
  ["Causal clarity", "causalClarity"],
  ["Evidence traceability", "evidenceTraceability"],
  ["Uncertainty disclosure", "uncertaintyDisclosure"],
  ["Internal consistency", "internalConsistency"]
] as const;

export function ExplainabilityHeatmap({ assessment }: { assessment: ExplainabilityAssessment }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
      {metrics.map(([label, key]) => {
        const value = assessment[key];
        return (
          <div
            className={cn(
              "rounded-md border p-3",
              value >= 8
                ? "bg-success/10"
                : value >= 6
                  ? "bg-accent/10"
                  : value >= 4
                    ? "bg-caution/10"
                    : "bg-danger/10"
            )}
            key={key}
          >
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value.toFixed(1)}</p>
          </div>
        );
      })}
    </div>
  );
}
