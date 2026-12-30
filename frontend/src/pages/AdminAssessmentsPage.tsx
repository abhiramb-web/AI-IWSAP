import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Search,
  ShieldCheck,
  Filter,
  CheckCircle2,
  AlertTriangle,
  BarChart3,
} from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";
import { ApiRequestError } from "../services/api";
import {
  getAdminAssessments,
  type AdminAssessment,
} from "../services/adminApi";

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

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

function statusClasses(status: string): string {
  switch (status.toLowerCase()) {
    case "completed":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "partial":
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
    case "failed":
      return "border-red-500/30 bg-red-500/10 text-red-300";
    default:
      return "border-slate-700 bg-slate-800 text-slate-300";
  }
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

export function AdminAssessmentsPage() {
  const navigate = useNavigate();

  const [assessments, setAssessments] = useState<AdminAssessment[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const limit = 20;

  // Fetch assessments using backend search and filters.
  const loadAssessments = useCallback(
    async (manual = false) => {
      if (manual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getAdminAssessments(
          limit,
          offset,
          debouncedSearch,
          riskFilter === "all" ? "" : riskFilter,
          statusFilter === "all" ? "" : statusFilter
        );

        setAssessments(response.items);
        setTotal(response.total);
      } catch (err) {
        setError(
          err instanceof ApiRequestError
            ? err.message
            : "Unable to load platform assessments."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [offset, debouncedSearch, riskFilter, statusFilter]
  );

  // Debounce search input.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setOffset(0);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // Load data whenever pagination or filters change.
  useEffect(() => {
    void loadAssessments();
  }, [loadAssessments]);

  // Results are filtered by the backend.
  const filteredAssessments = assessments;

  // Statistics for the currently loaded page.
  const completedCount = assessments.filter(
    (item) => item.status.toLowerCase() === "completed"
  ).length;

  const highRiskCount = assessments.filter((item) => {
    const risk = item.risk_level?.toLowerCase();
    return risk === "high" || risk === "critical";
  }).length;

  const scoredAssessments = assessments.filter(
    (item) => item.security_score !== null
  );

  const averageScore =
    scoredAssessments.length > 0
      ? Math.round(
          scoredAssessments.reduce(
            (sum, item) => sum + (item.security_score ?? 0),
            0
          ) / scoredAssessments.length
        )
      : null;

  const startRecord = total === 0 ? 0 : offset + 1;
  const endRecord = Math.min(offset + limit, total);
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setRiskFilter("all");
    setStatusFilter("all");
    setOffset(0);
  };

  return (
    <PageContainer>
      <div className="space-y-8">
        {/* HEADER */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-violet-300">
              <Activity size={17} />
              Administration
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-white">
              Assessment Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Monitor website security assessments across the entire
              AI-IWSAP platform.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadAssessments(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-violet-500 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </header>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* STATISTICS */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Assessments"
            value={total}
            description="Matching platform assessments"
            icon={BarChart3}
          />

          <StatCard
            title="Completed"
            value={completedCount}
            description="On the current page"
            icon={CheckCircle2}
          />

          <StatCard
            title="High / Critical Risk"
            value={highRiskCount}
            description="On the current page"
            icon={AlertTriangle}
          />

          <StatCard
            title="Average Score"
            value={averageScore === null ? "N/A" : `${averageScore}/100`}
            description="Scored assessments on current page"
            icon={ShieldCheck}
          />
        </section>

        {/* SEARCH AND FILTERS */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-300">
            <Filter size={17} className="text-violet-300" />
            Search and Filters
          </div>

          <div className="grid gap-3 lg:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setOffset(0);
                }}
                placeholder="Search URL, user, email or scan ID..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
              />
            </div>

            <select
              value={riskFilter}
              onChange={(event) => {
                setRiskFilter(event.target.value);
                setOffset(0);
              }}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300 outline-none focus:border-violet-500"
            >
              <option value="all">All Risk Levels</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="moderate">Moderate</option>
              <option value="low">Low</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setOffset(0);
              }}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300 outline-none focus:border-violet-500"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="partial">Partial</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              Search and filters apply across all platform assessments.
            </p>

            <button
              type="button"
              onClick={handleClearFilters}
              className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-violet-500"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* ASSESSMENT TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-800 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Platform Assessments
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Assessments submitted by all registered users.
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {filteredAssessments.length} displayed
            </span>
          </div>

          {loading ? (
            <div className="p-16 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-violet-400"
              />

              <p className="mt-4 text-sm text-slate-400">
                Loading platform assessments...
              </p>
            </div>
          ) : filteredAssessments.length === 0 ? (
            <div className="p-12 text-center">
              <ShieldCheck size={32} className="mx-auto text-slate-500" />

              <p className="mt-3 font-medium text-white">
                No assessments found
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left">
                <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-medium">Assessment</th>
                    <th className="px-6 py-4 font-medium">Performed By</th>
                    <th className="px-6 py-4 font-medium">Score</th>
                    <th className="px-6 py-4 font-medium">Risk</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Findings</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAssessments.map((item) => (
                    <tr
                      key={item.scan_id}
                      className="border-t border-slate-800 transition hover:bg-slate-800/30"
                    >
                      <td className="max-w-[240px] px-6 py-4">
                        <p
                          className="truncate text-sm font-medium text-white"
                          title={item.target_url}
                        >
                          {item.target_url}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Scan #{item.scan_id}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-white">
                          {item.performed_by_name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.performed_by_email ?? "Email unavailable"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-white">
                        {item.security_score === null
                          ? "N/A"
                          : `${item.security_score}/100`}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${riskClasses(item.risk_level)}`}
                        >
                          {item.risk_level ?? "Unavailable"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-300">
                        {item.total_findings}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-400">
                        {formatDate(item.created_at)}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/scan/${item.scan_id}/results`)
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

          {/* PAGINATION */}
          {!loading && total > 0 && (
            <div className="flex flex-col justify-between gap-4 border-t border-slate-800 px-6 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-400">
                Showing {startRecord}–{endRecord} of {total} assessments
                <span className="ml-2 text-slate-500">
                  (Page {currentPage} of {totalPages})
                </span>
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={offset === 0}
                  onClick={() =>
                    setOffset((previous) => Math.max(0, previous - limit))
                  }
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={offset + limit >= total}
                  onClick={() => setOffset((previous) => previous + limit)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}