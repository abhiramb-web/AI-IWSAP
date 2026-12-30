import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Target,
} from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";
import { ApiRequestError } from "../services/api";
import {
  getScanHistory,
  type ScanHistoryItem,
} from "../services/scanApi";

function riskClasses(risk: string | null): string {
  switch (risk?.toLowerCase()) {
    case "critical":
      return "border-red-500/30 bg-red-500/10 text-red-300";
    case "high":
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";
    case "moderate":
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
    case "low":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    default:
      return "border-slate-700 bg-slate-800 text-slate-300";
  }
}

function formatDate(value: string | null): string {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: typeof ShieldCheck;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{title}</p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
            {value}
          </p>
        </div>

        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500">{subtitle}</p>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();

  const [scans, setScans] = useState<ScanHistoryItem[]>([]);
  const [totalScans, setTotalScans] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      // Fetch the 20 most recent saved assessments.
      const response = await getScanHistory(20, 0);

      setScans(response.items);
      setTotalScans(response.total);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to load dashboard data. Check your backend connection."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const completedScans = scans.filter(
    (scan) => scan.status === "completed"
  );

  const scores = completedScans
    .map((scan) => scan.security_score)
    .filter((score): score is number => score !== null);

  const averageScore =
    scores.length > 0
      ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
      : null;

  const highRiskCount = scans.filter(
    (scan) =>
      scan.risk_level?.toLowerCase() === "high" ||
      scan.risk_level?.toLowerCase() === "critical"
  ).length;

  const moderateRiskCount = scans.filter(
    (scan) => scan.risk_level?.toLowerCase() === "moderate"
  ).length;

  const lowRiskCount = scans.filter(
    (scan) => scan.risk_level?.toLowerCase() === "low"
  ).length;

  const totalFindings = scans.reduce(
    (sum, scan) => sum + scan.total_findings,
    0
  );

  const latestScan = scans[0];

  return (
    <PageContainer>
      <div className="space-y-8">
        {/* Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-violet-300">
              <Activity size={17} />
              Security overview
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-white">
              Dashboard
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Monitor your website assessments, review security risks, and
              track the results of your recent scans.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void loadDashboard(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-violet-500 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => navigate("/scan/new")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
            >
              New Assessment
              <ArrowRight size={17} />
            </button>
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
              <p className="font-medium">Dashboard data unavailable</p>
              <p className="mt-1">{error}</p>

              <button
                type="button"
                onClick={() => void loadDashboard()}
                className="mt-3 font-medium underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-16 text-center">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-violet-400"
            />

            <p className="mt-4 text-sm text-slate-400">
              Loading your security overview...
            </p>
          </div>
        ) : (
          <>
            {/* Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total saved scans"
                value={totalScans}
                subtitle="All assessments saved in the database"
                icon={ShieldCheck}
              />

              <StatCard
                title="Average security score"
                value={averageScore === null ? "N/A" : `${averageScore}/100`}
                subtitle={`Calculated from ${scores.length} scored completed scans on this page`}
                icon={Target}
              />

              <StatCard
                title="High-risk assessments"
                value={highRiskCount}
                subtitle="High or Critical risk among the latest 20 scans"
                icon={ShieldAlert}
              />

              <StatCard
                title="Completed assessments"
                value={completedScans.length}
                subtitle="Successfully completed scans on this page"
                icon={CheckCircle2}
              />
            </section>

            {/* Risk summary */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Risk summary
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Risk levels across the latest {scans.length} saved scans.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/history")}
                  className="inline-flex items-center gap-2 self-start text-sm font-medium text-violet-300 hover:text-violet-200"
                >
                  View history
                  <ArrowRight size={15} />
                </button>
              </div>

              {scans.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-700 p-8 text-center">
                  <ShieldCheck
                    size={30}
                    className="mx-auto text-slate-500"
                  />

                  <p className="mt-3 font-medium text-white">
                    No assessments yet
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    Run your first assessment to populate this dashboard.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/scan/new")}
                    className="mt-4 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
                  >
                    Start assessment
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-5">
                    <p className="text-sm text-orange-300">
                      High / Critical
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-white">
                      {highRiskCount}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Assessments requiring closer review
                    </p>
                  </div>

                  <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-5">
                    <p className="text-sm text-yellow-300">Moderate</p>

                    <p className="mt-2 text-3xl font-semibold text-white">
                      {moderateRiskCount}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Assessments with moderate risk
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
                    <p className="text-sm text-emerald-300">Low</p>

                    <p className="mt-2 text-3xl font-semibold text-white">
                      {lowRiskCount}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Assessments with low risk
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Latest scan */}
            {latestScan && (
              <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-violet-300" />

                  <h2 className="text-lg font-semibold text-white">
                    Latest assessment
                  </h2>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div className="min-w-0">
                    <p
                      className="break-all text-base font-medium text-white"
                      title={latestScan.target_url}
                    >
                      {latestScan.target_url}
                    </p>

                    <p className="mt-2 text-sm text-slate-400">
                      Scan #{latestScan.display_scan_number ?? latestScan.scan_id} ·{" "}
                      {formatDate(latestScan.created_at)}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${riskClasses(
                          latestScan.risk_level
                        )}`}
                      >
                        {latestScan.risk_level ?? "Risk unavailable"}
                      </span>

                      <span className="text-sm text-slate-400">
                        {latestScan.total_findings} findings
                      </span>

                      <span className="text-sm text-slate-400">
                        {latestScan.modules_completed}/8 modules completed
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-5 py-3">
                      <p className="text-xs text-slate-400">
                        Security score
                      </p>

                      <p className="mt-1 text-2xl font-semibold text-white">
                        {latestScan.security_score === null
                          ? "N/A"
                          : `${latestScan.security_score}/100`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/scan/${latestScan.scan_id}/results`)
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-500"
                    >
                      View results
                      <ExternalLink size={15} />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Recent scans */}
            <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-800 px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Recent assessments
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Your most recently saved website scans.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/history")}
                  className="inline-flex items-center gap-2 self-start text-sm font-medium text-violet-300 hover:text-violet-200"
                >
                  All assessments
                  <ArrowRight size={15} />
                </button>
              </div>

              {scans.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  No saved assessments to display.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left">
                    <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-6 py-4 font-medium">Target</th>
                        <th className="px-6 py-4 font-medium">Score</th>
                        <th className="px-6 py-4 font-medium">Risk</th>
                        <th className="px-6 py-4 font-medium">Findings</th>
                        <th className="px-6 py-4 font-medium">Date</th>
                        <th className="px-6 py-4 text-right font-medium">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {scans.slice(0, 5).map((scan) => (
                        <tr
                          key={scan.scan_id}
                          className="border-t border-slate-800 transition hover:bg-slate-800/30"
                        >
                          <td className="max-w-[280px] px-6 py-4">
                            <p
                              className="truncate text-sm font-medium text-white"
                              title={scan.target_url}
                            >
                              {scan.target_url}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Scan #{scan.display_scan_number ?? scan.scan_id}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-sm font-semibold text-white">
                            {scan.security_score === null
                              ? "N/A"
                              : `${scan.security_score}/100`}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${riskClasses(
                                scan.risk_level
                              )}`}
                            >
                              {scan.risk_level ?? "Unavailable"}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-300">
                            {scan.total_findings}
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-400">
                            {formatDate(scan.created_at)}
                          </td>

                          <td className="px-6 py-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/scan/${scan.scan_id}/results`)
                              }
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-violet-500 hover:bg-violet-500/10"
                            >
                              View
                              <ExternalLink size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Assessment coverage */}
            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
                    <ShieldCheck size={22} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-white">
                      Eight assessment modules
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                      Website configuration checks
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-3 text-sm text-slate-300">
                  {[
                    "HTTP Security Headers",
                    "SSL/TLS",
                    "Cookie Security",
                    "HTTP Methods",
                    "DNS",
                    "Technology Detection",
                    "robots.txt",
                    "sitemap.xml",
                  ].map((module) => (
                    <li key={module} className="flex items-center gap-2">
                      <CheckCircle2
                        size={15}
                        className="shrink-0 text-emerald-400"
                      />
                      {module}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-orange-500/10 p-3 text-orange-300">
                    <ShieldAlert size={22} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-white">
                      Findings overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                      Combined findings from the latest {scans.length} scans
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-4xl font-semibold text-white">
                  {totalFindings}
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Total findings reported across the assessments currently
                  loaded on this dashboard. The same issue found in different
                  scans may be counted more than once.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/history")}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-violet-300 hover:text-violet-200"
                >
                  Review saved assessments
                  <ArrowRight size={15} />
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </PageContainer>
  );
}