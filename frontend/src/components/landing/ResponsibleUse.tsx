import { ShieldAlert } from "lucide-react";
import { Container } from "./Container";

export function ResponsibleUse() {
  return (
    <section id="responsible-use" className="scroll-mt-16">
      <Container className="py-16 lg:py-20">
        <div className="rounded-lg border border-high/30 bg-high-muted p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-canvas text-high">
              <ShieldAlert size={22} strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Responsible Use</h2>
              <p className="mt-2 max-w-2xl text-base font-medium leading-relaxed text-ink">
                Assess only systems you own or have explicit permission to
                test.
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
                AI-IWSAP is intended for authorized security assessment and
                for educational and security-engineering purposes. Assessing
                systems without authorization may be unlawful. Users are
                responsible for ensuring they have the appropriate
                permission before submitting any target.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
