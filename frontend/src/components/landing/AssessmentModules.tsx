import { ShieldCheck, Lock, Cookie, Route, Globe, Cpu, Bot, Map } from "lucide-react";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

const MODULES = [
  {
    title: "HTTP Security Headers",
    description: "Examines relevant HTTP response security headers.",
    icon: ShieldCheck,
  },
  {
    title: "SSL/TLS",
    description: "Examines HTTPS/TLS-related configuration and certificate information.",
    icon: Lock,
  },
  {
    title: "Cookie Security",
    description: "Assesses security-related cookie attributes.",
    icon: Cookie,
  },
  {
    title: "HTTP Methods",
    description: "Analyzes observed and advertised HTTP methods.",
    icon: Route,
  },
  {
    title: "DNS",
    description: "Examines relevant, publicly observable DNS information.",
    icon: Globe,
  },
  {
    title: "Technology Detection",
    description: "Identifies publicly observable web technologies where possible.",
    icon: Cpu,
  },
  {
    title: "robots.txt",
    description: "Analyzes robots.txt for publicly available crawler instructions and related exposure information.",
    icon: Bot,
  },
  {
    title: "sitemap.xml",
    description: "Analyzes sitemap information where available.",
    icon: Map,
  },
];

export function AssessmentModules() {
  return (
    <section id="assessment" className="scroll-mt-16 border-t border-border bg-surface">
      <Container className="py-16 lg:py-24">
        <SectionHeading
          title="Structured Web Security Assessment"
          description="AI-IWSAP examines observable, publicly accessible configuration across eight areas. It does not perform unrestricted exploitation or automatically compromise systems."
        />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="rounded-lg border border-border bg-canvas p-5 transition-colors hover:border-border-strong"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
                <Icon size={17} strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 text-sm font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
