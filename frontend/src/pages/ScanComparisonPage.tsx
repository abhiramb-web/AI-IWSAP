import { useEffect, useMemo, useState } from "react";
import {
  GitCompare,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Activity,
  Clock,
  ArrowRight,
} from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";

import {
  compareScans,
  getScanHistory,
  type ScanHistoryItem,
  type ScanComparisonResponse,
  type BackendFinding,
} from "../services/scanApi";

// ============================================
// Helpers
// ============================================

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

function formatDate(date: string | null): string {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function getSeverityClass(severity: string): string {
  switch (severity.toLowerCase()) {
    case "critical":
      return "border-red-500/30 bg-red-500/10 text-red-300";
    case "high":
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";
    case "medium":
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
    case "low":
      return "border-blue-500/30 bg-blue-500/10 text-blue-300";
    default:
      return "border-slate-700 bg-slate-800 text-slate-300";
  }
}

// ============================================
// Finding List
// ============================================

function FindingList({
  title,
  findings,
  emptyMessage,
  accent,
}: {
  title: string;
  findings: BackendFinding[];
  emptyMessage: string;
  accent: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">
          {title}
        </h2>

        <span
          className={`rounded-full border px-3 py-1 text-sm font-medium ${accent}`}
        >
          {findings.length}
        </span>
      </div>

      {findings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center">
          <CheckCircle2
            size={24}
            className="mx-auto text-slate-500"
          />

          <p className="mt-3 text-sm text-slate-400">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {findings.map((finding, index) => (
            <div
              key={`${finding.id}-${index}`}
              className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 transition hover:border-slate-700"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getSeverityClass(
                    finding.severity
                  )}`}
                >
                  {finding.severity}
                </span>

                <span className="text-xs text-slate-500">
                  {finding.module}
                </span>
              </div>

              <h3 className="font-medium text-white">
                {finding.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {finding.description}
              </p>

              {finding.recommendation && (
                <div className="mt-3 rounded-lg border border-violet-500/20 bg-violet-500/5 p-3">
                  <p className="text-xs font-medium text-violet-300">
                    Recommendation
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-300">
                    {finding.recommendation}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ============================================
// Score Card
// ============================================

function ScoreCard({
  title,
  score,
  risk,
  icon: Icon,
  subtitle,
}: {
  title: string;
  score: number | null;
  risk: string | null;
  icon: typeof ShieldCheck;
  subtitle: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{title}</p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
            {typeof score === "number" ? score : "N/A"}
            {typeof score === "number" && (
              <span className="ml-1 text-base font-medium text-slate-500">
                /100
              </span>
            )}
          </p>
        </div>

        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-3">
        <span
          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getSeverityClass(
            risk ?? ""
          )}`}
        >
          {risk ?? "Risk unavailable"}
        </span>
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}

// ============================================
// Main Page
// ============================================

export function ScanComparisonPage() {
  const [scans, setScans] = useState<ScanHistoryItem[]>([]);
  const [baselineId, setBaselineId] = useState("");
  const [currentId, setCurrentId] = useState("");

  const [comparison, setComparison] =
    useState<ScanComparisonResponse | null>(null);

  const [loadingScans, setLoadingScans] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");

  // ------------------------------------------
  // Load scan history
  // ------------------------------------------

  useEffect(() => {
    async function loadScans() {
      try {
        setLoadingScans(true);
        setError("");

        const response = await getScanHistory(100, 0);

        setScans(response.items);

        if (response.items.length >= 2) {
          setBaselineId(String(response.items[1].scan_id));
          setCurrentId(String(response.items[0].scan_id));
        } else if (response.items.length === 1) {
          setBaselineId(String(response.items[0].scan_id));
          setCurrentId("");
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load scan history."
        );
      } finally {
        setLoadingScans(false);
      }
    }

    void loadScans();
  }, []);

  // ------------------------------------------
  // Selected baseline
  // ------------------------------------------

  const baselineScan = useMemo(
    () =>
      scans.find(
        (scan) => String(scan.scan_id) === baselineId
      ),
    [scans, baselineId]
  );

  // ------------------------------------------
  // Same website scans
  // ------------------------------------------

  const matchingScans = useMemo(() => {
    if (!baselineScan) return [];

    const hostname = getHostname(baselineScan.target_url);

    return scans.filter(
      (scan) =>
        getHostname(scan.target_url) === hostname &&
        scan.scan_id !== baselineScan.scan_id
    );
  }, [scans, baselineScan]);

  // ------------------------------------------
  // Calculate score difference
  // ------------------------------------------

  const baselineScore = comparison?.baseline.security_score;
  const currentScore = comparison?.current.security_score;

  const scoreDelta =
    typeof baselineScore === "number" &&
    typeof currentScore === "number"
      ? currentScore - baselineScore
      : typeof comparison?.score_delta === "number"
        ? comparison.score_delta
        : null;

  const scoreResult =
    scoreDelta === null
      ? "unavailable"
      : scoreDelta > 0
        ? "improved"
        : scoreDelta < 0
          ? "declined"
          : "unchanged";

  // ------------------------------------------
  // Compare scans
  // ------------------------------------------

  async function handleCompare() {
    if (!baselineId || !currentId) {
      setError("Please select two scans to compare.");
      return;
    }

    if (baselineId === currentId) {
      setError("Select two different scans.");
      return;
    }

    try {
      setComparing(true);
      setError("");
      setComparison(null);

      const result = await compareScans(
        Number(baselineId),
        Number(currentId)
      );

      setComparison(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Comparison failed. Please try again."
      );
    } finally {
      setComparing(false);
    }
  }

  // ------------------------------------------
  // Loading
  // ------------------------------------------

  if (loadingScans) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 p-16">
          <RefreshCw
            size={24}
            className="mr-3 animate-spin text-violet-400"
          />

          <span className="text-sm text-slate-400">
            Loading scan history...
          </span>
        </div>
      </PageContainer>
    );
  }

  // ------------------------------------------
  // Page
  // ------------------------------------------

  return (
    <PageContainer>
      <div className="space-y-8">
        {/* Header */}

        <header>
          <div className="mb-2 flex items-center gap-2 text-sm text-violet-300">
            <Activity size={17} />
            Security analysis
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">
                Scan Comparison
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                Compare two assessments of the same website to
                track security improvements, resolved issues,
                and newly detected risks.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-300">
              <GitCompare size={17} className="text-violet-300" />
              Assessment comparison
            </div>
          </div>
        </header>

        {/* Error */}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <div>
              <p className="font-medium">Comparison unavailable</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Scan selection */}

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex items-center gap-2">
            <GitCompare size={19} className="text-violet-300" />

            <h2 className="text-lg font-semibold text-white">
              Select assessments
            </h2>
          </div>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Choose two scans of the same website. The baseline
            represents the earlier assessment, while the current
            scan represents the assessment you want to compare it with.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {/* Baseline */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Baseline Scan
              </label>

              <select
                value={baselineId}
                onChange={(event) => {
                  const nextBaselineId = event.target.value;

                  setBaselineId(nextBaselineId);
                  setComparison(null);
                  setError("");

                  const selected = scans.find(
                    (scan) =>
                      String(scan.scan_id) === nextBaselineId
                  );

                  if (selected) {
                    const hostname = getHostname(
                      selected.target_url
                    );

                    const matching = scans.find(
                      (scan) =>
                        scan.scan_id !== selected.scan_id &&
                        getHostname(scan.target_url) === hostname
                    );

                    setCurrentId(
                      matching ? String(matching.scan_id) : ""
                    );
                  } else {
                    setCurrentId("");
                  }
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-sm text-slate-200 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              >
                <option value="">Select baseline scan</option>

                {scans.map((scan) => (
                  <option
                    key={scan.scan_id}
                    value={String(scan.scan_id)}
                  >
                    #{scan.display_scan_number ?? scan.scan_id} — {scan.target_url}
                  </option>
                ))}
              </select>

              {baselineScan && (
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <Clock size={14} />

                  {formatDate(baselineScan.created_at)}
                </div>
              )}
            </div>

            {/* Current */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Current Scan
              </label>

              <select
                value={currentId}
                onChange={(event) => {
                  setCurrentId(event.target.value);
                  setComparison(null);
                  setError("");
                }}
                disabled={
                  !baselineScan ||
                  matchingScans.length === 0
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-sm text-slate-200 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select current scan</option>

                {matchingScans.map((scan) => (
                  <option
                    key={scan.scan_id}
                    value={String(scan.scan_id)}
                  >
                    #{scan.display_scan_number ?? scan.scan_id} — {scan.target_url}
                  </option>
                ))}
              </select>

              {currentId && (
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <Clock size={14} />

                  {formatDate(
                    scans.find(
                      (scan) =>
                        String(scan.scan_id) === currentId
                    )?.created_at ?? null
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Empty state */}

          {scans.length === 0 && (
            <div className="mt-5 rounded-xl border border-dashed border-slate-700 p-6 text-center">
              <ShieldCheck
                size={28}
                className="mx-auto text-slate-500"
              />

              <p className="mt-3 font-medium text-white">
                No assessments found
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Run a website assessment before comparing scans.
              </p>
            </div>
          )}

          {/* Need another scan */}

          {baselineScan &&
            matchingScans.length === 0 && (
              <div className="mt-5 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm text-yellow-200">
                You need another scan of{" "}
                <strong>
                  {getHostname(baselineScan.target_url)}
                </strong>{" "}
                before you can compare results.
              </div>
            )}

          {/* Compare button */}

          <button
            type="button"
            onClick={() => void handleCompare()}
            disabled={
              comparing ||
              !baselineId ||
              !currentId ||
              matchingScans.length === 0
            }
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {comparing ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <GitCompare size={16} />
            )}

            {comparing ? "Comparing assessments..." : "Compare Scans"}

            {!comparing && <ArrowRight size={16} />}
          </button>
        </section>

        {/* Comparison results */}

        {comparison && (
          <div className="space-y-6">
            {/* Score cards */}

            <section>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-white">
                  Security score comparison
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Score difference is calculated as current score
                  minus baseline score.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <ScoreCard
                  title="Baseline Score"
                  score={baselineScore ?? null}
                  risk={comparison.baseline.risk_level}
                  icon={ShieldCheck}
                  subtitle="Earlier assessment"
                />

                <ScoreCard
                  title="Current Score"
                  score={currentScore ?? null}
                  risk={comparison.current.risk_level}
                  icon={Activity}
                  subtitle="Latest selected assessment"
                />

                {/* Score change */}

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-400">
                        Score Change
                      </p>

                      <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
                        {scoreDelta === null
                          ? "N/A"
                          : `${scoreDelta > 0 ? "+" : ""}${scoreDelta}`}
                      </p>
                    </div>

                    <div
                      className={`rounded-xl p-3 ${
                        scoreResult === "improved"
                          ? "bg-emerald-500/10 text-emerald-300"
                          : scoreResult === "declined"
                            ? "bg-red-500/10 text-red-300"
                            : "bg-violet-500/10 text-violet-300"
                      }`}
                    >
                      {scoreResult === "improved" ? (
                        <TrendingUp size={21} />
                      ) : scoreResult === "declined" ? (
                        <TrendingDown size={21} />
                      ) : (
                        <Minus size={21} />
                      )}
                    </div>
                  </div>

                  <p
                    className={`mt-3 text-xs font-medium capitalize ${
                      scoreResult === "improved"
                        ? "text-emerald-300"
                        : scoreResult === "declined"
                          ? "text-red-300"
                          : "text-slate-400"
                    }`}
                  >
                    {scoreResult}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    {scoreResult === "improved"
                      ? "The security score increased."
                      : scoreResult === "declined"
                        ? "The security score decreased."
                        : scoreResult === "unchanged"
                          ? "The security score remained the same."
                          : "Score change could not be calculated."}
                  </p>
                </div>
              </div>
            </section>

            {/* Findings summary */}

            <section>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-white">
                  Findings summary
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Changes detected between the selected assessments.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "New Findings",
                    value: comparison.new_findings.length,
                    subtitle: "Newly detected issues",
                    color:
                      "border-red-500/20 bg-red-500/5 text-red-300",
                  },
                  {
                    label: "Resolved Findings",
                    value: comparison.resolved_findings.length,
                    subtitle: "Issues no longer detected",
                    color:
                      "border-emerald-500/20 bg-emerald-500/5 text-emerald-300",
                  },
                  {
                    label: "Unchanged Findings",
                    value: comparison.unchanged_findings.length,
                    subtitle: "Issues present in both scans",
                    color:
                      "border-slate-700 bg-slate-800/40 text-slate-300",
                  },
                  {
                    label: "Severity Changes",
                    value: comparison.severity_changes.length,
                    subtitle: "Issues with changed severity",
                    color:
                      "border-orange-500/20 bg-orange-500/5 text-orange-300",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
                  >
                    <p className="text-sm text-slate-400">
                      {item.label}
                    </p>

                    <p className="mt-3 text-3xl font-semibold text-white">
                      {item.value}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {item.subtitle}
                    </p>

                    <div
                      className={`mt-4 inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${item.color}`}
                    >
                      {item.value} detected
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Module warnings */}

            {comparison.unavailable_modules.length > 0 && (
              <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-5">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-yellow-300"
                  />

                  <div>
                    <p className="font-medium text-yellow-200">
                      Some modules could not be compared
                    </p>

                    <p className="mt-2 text-sm leading-6 text-yellow-200/70">
                      {comparison.unavailable_modules.join(", ")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Severity changes */}

            {comparison.severity_changes.length > 0 && (
              <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <h2 className="text-lg font-semibold text-white">
                  Severity Changes
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Findings whose severity changed between scans.
                </p>

                <div className="mt-5 space-y-3">
                  {comparison.severity_changes.map(
                    (change, index) => (
                      <div
                        key={`${change.title}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                      >
                        <div>
                          <p className="font-medium text-white">
                            {change.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {change.module}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getSeverityClass(
                              change.old_severity
                            )}`}
                          >
                            {change.old_severity}
                          </span>

                          <ArrowRight
                            size={15}
                            className="text-slate-500"
                          />

                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getSeverityClass(
                              change.new_severity
                            )}`}
                          >
                            {change.new_severity}
                          </span>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </section>
            )}

            {/* Finding details */}

            <FindingList
              title="New Findings"
              findings={comparison.new_findings}
              emptyMessage="No new findings detected."
              accent="border-red-500/20 bg-red-500/5 text-red-300"
            />

            <FindingList
              title="Resolved Findings"
              findings={comparison.resolved_findings}
              emptyMessage="No findings were resolved between these scans."
              accent="border-emerald-500/20 bg-emerald-500/5 text-emerald-300"
            />

            <FindingList
              title="Unchanged Findings"
              findings={comparison.unchanged_findings}
              emptyMessage="No unchanged findings."
              accent="border-slate-700 bg-slate-800/40 text-slate-300"
            />

            {/* Completion */}

            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  size={21}
                  className="mt-0.5 shrink-0 text-emerald-300"
                />

                <div>
                  <p className="font-medium text-emerald-200">
                    Comparison completed successfully
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    Review the results above to understand how
                    the website&apos;s security changed between
                    the two assessments.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageContainer>
  );
}