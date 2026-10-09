import { ArrowRight } from "lucide-react";
import { Fragment } from "react";

interface FlowChainProps {
  steps: string[];
  /** Optionally highlight one step differently (e.g. the AI engine step). */
  emphasize?: string[];
}

export function FlowChain({ steps, emphasize = [] }: FlowChainProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
      {steps.map((step, index) => (
        <Fragment key={step}>
          {index > 0 && (
            <ArrowRight size={15} className="shrink-0 text-ink-faint" aria-hidden="true" />
          )}
          <span
            className={`rounded-md border px-3 py-2 text-sm font-medium ${
              emphasize.includes(step)
                ? "border-accent-strong/40 bg-accent-muted text-ink"
                : "border-border bg-surface text-ink-muted"
            }`}
          >
            {step}
          </span>
        </Fragment>
      ))}
    </div>
  );
}
