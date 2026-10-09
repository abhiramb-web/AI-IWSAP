import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldHalf, Menu, X } from "lucide-react";
import { Container } from "./Container";

const SECTION_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Assessment", href: "#assessment" },
  { label: "AI Diagnosis", href: "#ai-diagnosis" },
  { label: "Reports", href: "#reports" },
];

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
            <ShieldHalf size={18} strokeWidth={1.75} />
          </span>
          <span className="font-display text-sm font-semibold tracking-tight text-ink">
            AI-IWSAP
          </span>
        </a>

        <nav aria-label="Section" className="hidden items-center gap-7 lg:flex">
          {SECTION_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-ink-muted transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to="/login"
            className="rounded-md px-3 py-2 text-sm font-medium text-ink-muted hover:text-ink"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="flex h-9 w-9 items-center justify-center rounded-md text-ink-muted hover:bg-surface-hover hover:text-ink lg:hidden"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </Container>

      {mobileOpen && (
        <div className="border-t border-border bg-canvas lg:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {SECTION_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-2.5 text-sm text-ink-muted hover:bg-surface-hover hover:text-ink"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2 border-t border-border pt-3">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-md border border-border-strong px-3 py-2 text-center text-sm font-medium text-ink hover:bg-surface-hover"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-md bg-accent px-3 py-2 text-center text-sm font-medium text-white hover:bg-accent-strong"
              >
                Get Started
              </Link>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
