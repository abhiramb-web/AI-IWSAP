import { Fragment } from "react";
import { Plus } from "lucide-react";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

const COMPOSITION = [
  "Web Security Assessment",
  "Finding Normalization",
  "Risk Assessment",
  "AI-Assisted Interpretation",
  "Reporting",
];

export function AboutSection() {
  return (
    <section id="about" className="scroll-mt-16">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          title="What is AI-IWSAP?"
          description="AI-IWSAP is a structured web security assessment platform. It combines observable security assessment, finding normalization, risk assessment, and AI-assisted interpretation to help users understand security configuration issues and prioritize remediation."
        />

        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          {COMPOSITION.map((item, index) => (
            <Fragment key={item}>
              {index > 0 && (
                <Plus size={14} className="shrink-0 text-ink-faint" aria-hidden="true" />
              )}
              <span className="rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-ink">
                {item}
              </span>
            </Fragment>
          ))}
        </div>
      </Container>
    </section>
  );
}
