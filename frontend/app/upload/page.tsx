import { SiteShell } from "@/components/layout/site-shell";
import { EvidenceUploadForm } from "@/app/upload/evidence-upload-form";

export default function UploadPage() {
  return (
    <SiteShell>
      <div>
        <p className="small-caps text-[11px] font-semibold text-accent">Case submission</p>
        <h1 className="mt-2 text-4xl font-semibold">Forensic AI report intake</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          Submit an existing forensic AI report containing the model conclusion, confidence statement, explanation text, metadata, evidence references, and validation claims.
        </p>
      </div>
      <section className="mt-6">
        <EvidenceUploadForm />
      </section>
    </SiteShell>
  );
}
