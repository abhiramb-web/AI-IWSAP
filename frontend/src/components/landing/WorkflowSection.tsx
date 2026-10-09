import {
  UploadCloud,
  CheckCircle2,
  ScanSearch,
  Layers,
  ListChecks,
  Gauge,
  Sparkles,
  FileText,
} from "lucide-react";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  { title: "Submit Authorized Target", description: "Provide the URL of a system you own or have explicit permission to assess.", icon: UploadCloud },
  { title: "Validate Target", description: "The target is checked for basic reachability and validity before assessment begins.", icon: CheckCircle2 },
  { title: "Perform Structured Assessment", description: "The assessment engine examines the eight configuration areas outlined above.", icon: ScanSearch },
  { title: "Collect Evidence", description: "Observed configuration details are captured as supporting evidence for each finding.", icon: Layers },
  { title: "Normalize Findings", description: "Raw evidence is structured into consistent, categorized findings.", icon: ListChecks },
  { title: "Calculate Risk", description: "Findings are classified by severity and combined into a risk assessment.", icon: Gauge },
  { title: "Generate AI-Assisted Diagnosis", description: "Findings and risk context are interpreted to produce a diagnostic explanation.", icon: Sparkles },
  { title: "Generate Security Report", description: "Results are compiled into a structured, exportable security report.", icon: FileText },
];

export function WorkflowSection() {
  return (
    <section id="how-it-works" className="scroll-mt-16">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          title="How It Works"
          description="Every assessment follows the same structured pipeline, from target submission to AI-assisted diagnosis and reporting."
        />

        <ol className="mt-10 max-w-2xl">
          {STEPS.map(({ title, description, icon: Icon }, index) => {
            const isLast = index === STEPS.length - 1;
            return (
              <li key={title} className="relative flex gap-4 pb-8 last:pb-0">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[19px] top-10 h-[calc(100%-2rem)] w-px bg-border"
                  />
                )}
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-accent-strong">
                  <Icon size={18} strokeWidth={1.75} />
                </span>
                <div className="pt-1.5">
                  <p className="text-xs font-medium text-ink-faint">Step {index + 1}</p>
                  <h3 className="mt-0.5 text-sm font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
