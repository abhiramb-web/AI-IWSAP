import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { getSavedScan } from "../../services/scanApi";
import { useAuth } from "../../context/AuthContext";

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
  return SEGMENT_LABELS[segment] ?? segment;
}

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  const [displayScanNumber, setDisplayScanNumber] =
    useState<number | null>(null);

  const segments = pathname.split("/").filter(Boolean);

  const scanId =
    segments[0] === "scan" &&
    segments[1] &&
    /^\d+$/.test(segments[1])
      ? Number(segments[1])
      : null;

  useEffect(() => {
    let cancelled = false;

    async function loadDisplayNumber() {
      setDisplayScanNumber(null);

      if (scanId === null || user?.role === "admin") {
        return;
      }

      try {
        const scan = await getSavedScan(scanId);

        if (!cancelled) {
          setDisplayScanNumber(
            scan.display_scan_number ?? scan.scan_id
          );
        }
      } catch {
        if (!cancelled) {
          setDisplayScanNumber(null);
        }
      }
    }

    void loadDisplayNumber();

    return () => {
      cancelled = true;
    };
  }, [scanId, user?.role]);

  if (segments.length === 0) {
    return (
      <span className="text-sm font-medium text-ink">
        Dashboard
      </span>
    );
  }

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

          let label = labelForSegment(segment);

          if (index === 1 && scanId !== null) {
            if (user?.role === "admin") {
              label = String(scanId);
            } else if (displayScanNumber !== null) {
              label = String(displayScanNumber);
            } else {
              label = "Assessment";
            }
          }

          return (
            <li key={path} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight
                  size={14}
                  className="text-ink-faint"
                  aria-hidden="true"
                />
              )}

              {isLast ? (
                <span
                  aria-current="page"
                  className={`font-medium text-ink ${
                    isDynamic ? "font-mono text-xs" : ""
                  }`}
                >
                  {label}
                </span>
              ) : (
                <Link
                  to={path}
                  className={`text-ink-muted hover:text-ink ${
                    isDynamic ? "font-mono text-xs" : ""
                  }`}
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