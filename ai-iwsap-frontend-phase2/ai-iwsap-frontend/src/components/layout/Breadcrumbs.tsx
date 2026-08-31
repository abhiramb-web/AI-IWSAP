import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";

// Friendly labels for known static route segments. Segments not listed here
// (scan IDs, finding IDs) are assumed to be dynamic identifiers.
const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  scan: "Scan",
  new: "New Assessment",
  progress: "Progress",
  results: "Results",
  findings: "Findings",
  diagnosis: "AI Diagnosis",
  history: "Scan History",
  comparison: "Scan Comparison",
  reports: "Security Report",
  assistant: "AI Assistant",
  settings: "Settings",
};

function labelForSegment(segment: string): string {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  // Looks like a dynamic identifier (scanId, findingId) - show it verbatim
  // in monospace rather than guessing a human label.
  return segment;
}

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return (
      <span className="text-sm font-medium text-ink">Dashboard</span>
    );
  }

  // Precompute each crumb's full path up front rather than mutating a
  // variable during the render/map pass.
  const crumbs = segments.map((segment, index) => ({
    segment,
    path: `/${segments.slice(0, index + 1).join("/")}`,
    isLast: index === segments.length - 1,
  }));

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map(({ segment, path, isLast }, index) => {
          const isDynamic = !SEGMENT_LABELS[segment];
          const label = labelForSegment(segment);

          return (
            <li key={path} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight size={14} className="text-ink-faint" aria-hidden="true" />
              )}
              {isLast ? (
                <span
                  aria-current="page"
                  className={`font-medium text-ink ${isDynamic ? "font-mono text-xs" : ""}`}
                >
                  {label}
                </span>
              ) : (
                <Link
                  to={path}
                  className={`text-ink-muted hover:text-ink ${isDynamic ? "font-mono text-xs" : ""}`}
                >
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
