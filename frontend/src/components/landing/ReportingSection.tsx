import { FileSearch, Gauge, Sparkles, ListChecks, FileText, History } from "lucide-react";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

const DELIVERABLES = [
  { title: "Security Findings", description: "Structured, evidence-backed findings for each assessed area.", icon: FileSearch },
  { title: "Risk Overview", description: "Severity breakdown and an overall project-defined risk assessment.", icon: Gauge },
  { title: "AI Diagnosis", description: "AI-assisted interpretation of the findings and risk context.", icon: Sparkles },
  { title: "Recommendations", description: "Actionable remediation guidance for each finding.", icon: ListChecks },
  { title: "Security Reports", description: "A structured, exportable report of the full assessment.", icon: FileText },
  { title: "Scan History", description: "A record of past assessments for tracking change over time.", icon: History },
];

const FINDING_FIELDS = [
  "Finding",
  "Category",
  "Severity",
  "Status",
  "Evidence",
  "Description",
  "Recommendation",
  "OWASP Mapping",
];

export function ReportingSection() {
  return (
    <section id="reports" className="scroll-mt-16 border-t border-border bg-surface">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          title="Findings & Reporting"
          description="Every assessment produces a consistent set of outputs, from individual findings through to a complete security report."
        />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DELIVERABLES.map(({ title, description, icon: Icon }) => (
            <div key={title} className="rounded-lg border border-border bg-canvas p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
                <Icon size={17} strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 text-sm font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-semibold text-ink">Each finding includes:</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {FINDING_FIELDS.map((field) => (
              <span
                key={field}
                className="rounded-md border border-border bg-canvas px-2.5 py-1.5 font-mono text-xs text-ink-muted"
              >
                {field}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
