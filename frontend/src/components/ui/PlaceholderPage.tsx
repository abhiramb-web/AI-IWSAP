import type { LucideIcon } from "lucide-react";
import { Construction } from "lucide-react";
import { PageContainer } from "./PageContainer";

interface PlaceholderPageProps {
  title: string;
  phase: string;
  description?: string;
  icon?: LucideIcon;
}

/**
 * Consistent "not built yet" screen for routes that exist for navigation
 * purposes but whose real functionality lands in a later phase.
 */
export function PlaceholderPage({
  title,
  phase,
  description,
  icon: Icon = Construction,
}: PlaceholderPageProps) {
  return (
    <PageContainer>
      <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
          <Icon size={20} strokeWidth={1.75} />
        </div>
        <h1 className="font-display text-xl font-semibold text-ink">{title}</h1>
        <p className="mt-2 max-w-sm text-sm text-ink-muted">
          {description ?? `This page is built in ${phase}.`}
        </p>
        <p className="mt-4 font-mono text-xs text-ink-faint">{phase}</p>
      </div>
    </PageContainer>
  );
}
