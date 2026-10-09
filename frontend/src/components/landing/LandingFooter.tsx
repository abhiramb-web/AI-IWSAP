import { Link } from "react-router-dom";
import { ShieldHalf } from "lucide-react";
import { Container } from "./Container";

// Product links point to the closest existing static route. "Reports" and
// "AI Diagnosis" are scan-scoped (/reports/:scanId, /scan/:scanId/diagnosis)
// so they route to Scan History / AI Assistant respectively until a scan
// context exists - same reasoning applied to the sidebar in Phase 2.
const PRODUCT_LINKS = [
  { label: "Assessment", to: "/scan/new" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Reports", to: "/history" },
  { label: "AI Diagnosis", to: "/assistant" },
];

// Resources point to real sections on this page rather than fabricated docs.
const RESOURCE_LINKS = [
  { label: "Documentation", href: "#how-it-works" },
  { label: "Responsible Use", href: "#responsible-use" },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <Container className="py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
                <ShieldHalf size={15} strokeWidth={1.75} />
              </span>
              <span className="font-display text-sm font-semibold text-ink">AI-IWSAP</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
              AI Intelligent Web Security Assessment Platform — structured,
              authorized web security assessment with AI-assisted diagnosis.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
              Product
            </h3>
            <ul className="mt-3 space-y-2">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-ink-muted hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
              Resources
            </h3>
            <ul className="mt-3 space-y-2">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-ink-muted hover:text-ink">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
              Project
            </h3>
            <ul className="mt-3 space-y-2">
              <li>
                <a href="#about" className="text-sm text-ink-muted hover:text-ink">
                  About AI-IWSAP
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6">
          <p className="font-mono text-xs text-ink-faint">
            AI-IWSAP — B.Tech Cybersecurity Major Project
          </p>
        </div>
      </Container>
    </footer>
  );
}
