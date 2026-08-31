import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Container } from "./Container";
import { AssessmentPreviewCard } from "./AssessmentPreviewCard";

export function HeroSection() {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* Subtle, static vignette - not a decorative gradient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,var(--color-accent-muted),transparent)] opacity-40"
      />

      <Container className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:gap-10 lg:py-24">
        <div>
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
            AI-Assisted Web Security Assessment
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            AI-IWSAP helps authorized users assess observable web security
            configurations, organize security findings, evaluate risk, and
            obtain AI-assisted diagnostic insights and remediation guidance.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/scan/new"
              className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
            >
              Start Assessment
              <ArrowRight size={16} />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-md border border-border-strong px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface-hover"
            >
              Explore Platform
            </a>
          </div>

          <p className="mt-6 text-xs text-ink-faint">
            For use only on systems you own or have explicit permission to
            assess.
          </p>
        </div>

        <div className="flex justify-center lg:justify-end">
          <AssessmentPreviewCard />
        </div>
      </Container>
    </section>
  );
}
