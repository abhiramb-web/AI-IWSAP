import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Container } from "./Container";

export function CallToAction() {
  return (
    <section className="border-t border-border">
      <Container className="py-16 text-center lg:py-24">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Understand Your Web Security Posture
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-ink-muted">
          Start an authorized assessment and turn technical security
          evidence into actionable insights.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/scan/new"
            className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            Start Assessment
            <ArrowRight size={16} />
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-md border border-border-strong px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface-hover"
          >
            View Dashboard
          </Link>
        </div>
      </Container>
    </section>
  );
}
