import { ShieldCheck, Lock, Cookie, Globe } from "lucide-react";

const CATEGORY_ROWS = [
  { label: "HTTP Security Headers", icon: ShieldCheck },
  { label: "SSL/TLS Configuration", icon: Lock },
  { label: "Cookie Security", icon: Cookie },
  { label: "DNS Configuration", icon: Globe },
];

/**
 * Static, illustrative representation of the results dashboard. This is
 * intentionally NOT animated and does not simulate a live scan - it exists
 * only to give visitors a sense of the interface, and is clearly labeled
 * as such so it can't be mistaken for real assessment output.
 */
export function AssessmentPreviewCard() {
  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-surface shadow-lg shadow-black/20">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <span className="text-sm font-medium text-ink">Assessment Overview</span>
        <span className="rounded-full bg-surface-raised px-2.5 py-1 text-[11px] font-medium text-ink-faint">
          Illustrative preview
        </span>
      </div>

      <div className="px-5 py-5">
        {/* Representative risk scale - not a real or live score */}
        <div className="mb-5">
          <div className="mb-1.5 flex items-center justify-between text-xs text-ink-muted">
            <span>Risk scale (example)</span>
            <span className="font-mono text-ink-faint">illustrative</span>
          </div>
          <div className="flex h-2 overflow-hidden rounded-full">
            <div className="w-1/4 bg-success" />
            <div className="w-1/4 bg-low" />
            <div className="w-1/4 bg-medium" />
            <div className="w-1/4 bg-high" />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint">
            <span>Minimal</span>
            <span>Critical</span>
          </div>
        </div>

        {/* Representative category list - structure only, no findings/verdicts */}
        <ul className="space-y-2">
          {CATEGORY_ROWS.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="flex items-center justify-between rounded-md border border-border bg-canvas px-3 py-2.5"
            >
              <span className="flex items-center gap-2.5 text-sm text-ink-muted">
                <Icon size={15} className="text-ink-faint" />
                {label}
              </span>
              <span className="rounded bg-surface-raised px-2 py-0.5 text-[11px] text-ink-faint">
                Assessed
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
