import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";
import { FlowChain } from "./FlowChain";

const RISK_STEPS = [
  "Findings",
  "Severity Classification",
  "Risk Analysis",
  "Security Score",
  "Prioritized Actions",
];

export function RiskSection() {
  return (
    <section className="border-t border-border bg-surface">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          title="Risk Assessment"
          description="Individual findings are classified by severity and combined into an overall risk assessment, so remediation effort can be prioritized where it matters most."
        />

        <div className="mt-8">
          <FlowChain steps={RISK_STEPS} emphasize={["Security Score"]} />
        </div>

        <div className="mt-8 max-w-2xl rounded-lg border border-border bg-canvas p-4">
          <p className="text-sm leading-relaxed text-ink-muted">
            The security score and risk level reflect a{" "}
            <span className="font-medium text-ink">project-defined scoring methodology</span>{" "}
            used by this platform to help prioritize findings. It is not an
            official, universal, or industry-certified security score, and
            does not represent a complete penetration test or guarantee of
            security.
          </p>
        </div>
      </Container>
    </section>
  );
}
