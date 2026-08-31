import { ClipboardList, FileSearch, Gauge, Sparkles, FileText } from "lucide-react";
import { Container } from "./Container";

const CAPABILITIES = [
  { label: "Structured Assessment", icon: ClipboardList },
  { label: "Evidence-Based Findings", icon: FileSearch },
  { label: "Risk Analysis", icon: Gauge },
  { label: "AI-Assisted Diagnosis", icon: Sparkles },
  { label: "Security Reporting", icon: FileText },
];

export function CapabilitySection() {
  return (
    <section id="features" className="scroll-mt-16 border-y border-border bg-surface">
      <Container className="py-10">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          {CAPABILITIES.map(({ label, icon: Icon }) => (
            <li key={label} className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
                <Icon size={17} strokeWidth={1.75} />
              </span>
              <span className="text-sm font-medium text-ink">{label}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
