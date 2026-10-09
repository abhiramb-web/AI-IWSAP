import { CheckCircle2 } from "lucide-react";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";
import { FlowChain } from "./FlowChain";

const AI_STEPS = [
  "Assessment Evidence",
  "Normalized Findings",
  "Risk Context",
  "AI Engine",
  "Qwen 3",
  "Diagnostic Explanation",
  "Remediation Guidance",
];

const AI_ROLE = [
  "Summarize findings",
  "Interpret security posture",
  "Explain technical findings in plain language",
  "Prioritize issues",
  "Provide remediation guidance",
];

export function AiDiagnosisSection() {
  return (
    <section id="ai-diagnosis" className="scroll-mt-16">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          title="AI-Assisted Diagnosis"
          description="Once findings are collected and risk-scored, the AI engine - powered by Qwen 3 running on Ollama - interprets that structured information to produce a diagnostic explanation and remediation guidance."
        />

        <div className="mt-8">
          <FlowChain steps={AI_STEPS} emphasize={["AI Engine", "Qwen 3"]} />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-ink">AI is used to:</h3>
            <ul className="mt-3 space-y-2.5">
              {AI_ROLE.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink-muted">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-border bg-surface p-5">
            <p className="text-sm leading-relaxed text-ink-muted">
              The AI engine interprets structured findings and risk
              context — it does not perform the technical assessment or
              independently discover vulnerabilities. The assessment engine
              collects technical evidence, the risk engine evaluates it, and
              the AI interprets the result.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
