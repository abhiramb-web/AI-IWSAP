import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Users,
  UserCheck,
  UserX,
  ClipboardList,
  ExternalLink,
  CalendarDays,
  TrendingUp,
} from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";
import { ApiRequestError } from "../services/api";
import type { LucideIcon } from "lucide-react";

import {
  getAdminDashboard,
  type AdminDashboardData,
  type AdminAssessment,
} from "../services/adminApi";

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

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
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

      <p className="mt-3 text-xs leading-5 text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}

function ActivityRow({
  scan,
  onView,
}: {
  scan: AdminAssessment;
  onView: (id: number) => void;
}) {
  return (
    <tr className="border-t border-slate-800 transition hover:bg-slate-800/30">
      <td className="max-w-[220px] px-5 py-4">
        <p
          className="truncate text-sm font-medium text-white"
          title={scan.target_url}
        >
          {scan.target_url}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Scan #{scan.scan_id}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm text-white">
          {scan.performed_by_name}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {scan.performed_by_email ?? "Legacy account"}
        </p>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${riskClasses(
            scan.risk_level
          )}`}
        >
          {scan.risk_level ?? "Unavailable"}
        </span>
      </td>

      <td className="px-5 py-4 text-sm font-semibold text-white">
        {scan.security_score === null
          ? "N/A"
          : `${scan.security_score}/100`}
      </td>

      <td className="px-5 py-4 text-sm text-slate-400">
        {formatDate(scan.created_at)}
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          onClick={() => onView(scan.scan_id)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-violet-500 hover:bg-violet-500/10"
        >
          View
          <ExternalLink size={14} />
        </button>
      </td>
    </tr>
  );
}

function ActivityChart({
  activity,
  days,
}: {
  activity: AdminDashboardData["daily_activity"];
  days: 7 | 30;
}) {
  const entries = activity.slice(-days);

  const maxCount = Math.max(
    1,
    ...entries.map((entry) => entry.count)
  );

  return (
    <div>
      <div className="flex h-48 items-end gap-1.5 sm:gap-2">
        {entries.map((entry) => {
          const height =
            entry.count === 0
              ? 3
              : Math.max(8, (entry.count / maxCount) * 100);

          return (
            <div
              key={entry.date}
              className="group relative flex h-full flex-1 flex-col justify-end"
              title={`${entry.date}: ${entry.count} assessments`}
            >
              <div
                className="w-full rounded-t-md bg-violet-500/80 transition hover:bg-violet-400"
                style={{ height: `${height}%` }}
              />

              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white shadow-xl group-hover:block">
                {entry.date}
                <br />
                {entry.count} assessments
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex justify-between text-xs text-slate-500">
        <span>{entries[0]?.date ?? ""}</span>
        <span>{entries[entries.length - 1]?.date ?? ""}</span>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const navigate = useNavigate();

  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [activityDays, setActivityDays] = useState<7 | 30>(7);

  const loadDashboard = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await getAdminDashboard();
      setData(response);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to load administrator dashboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const riskDistribution = data?.risk_distribution ?? {};
  const activityTotal = data?.daily_activity
  .slice(-activityDays)
  .reduce((total, item) => total + item.count, 0) ?? 0;

const averageScore = data?.security.average_score;

const assessmentStatuses = [
  {
    name: "Completed",
    count: data?.assessments.completed ?? 0,
    color: "bg-emerald-400",
    text: "text-emerald-300",
  },
  {
    name: "Partial",
    count: data?.assessments.partial ?? 0,
    color: "bg-yellow-400",
    text: "text-yellow-300",
  },
  {
    name: "Failed",
    count: data?.assessments.failed ?? 0,
    color: "bg-red-400",
    text: "text-red-300",
  },
];

  const riskLevels = [
    {
      name: "Critical",
      color: "text-red-300",
      count: riskDistribution.Critical ?? riskDistribution.critical ?? 0,
      border: "border-red-500/20",
      background: "bg-red-500/5",
    },
    {
      name: "High",
      color: "text-orange-300",
      count: riskDistribution.High ?? riskDistribution.high ?? 0,
      border: "border-orange-500/20",
      background: "bg-orange-500/5",
    },
    {
      name: "Moderate",
      color: "text-yellow-300",
      count: riskDistribution.Moderate ?? riskDistribution.moderate ?? 0,
      border: "border-yellow-500/20",
      background: "bg-yellow-500/5",
    },
    {
      name: "Low",
      color: "text-emerald-300",
      count: riskDistribution.Low ?? riskDistribution.low ?? 0,
      border: "border-emerald-500/20",
      background: "bg-emerald-500/5",
    },
  ];

  return (
    <PageContainer>
      <div className="space-y-8">
        {/* Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-violet-300">
              <ShieldCheck size={17} />
              Administrator overview
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-white">
              Admin Dashboard
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Monitor platform users, website assessments, security risks
              and recent platform activity.
            </p>
          </div>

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
        </header>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <div>
              <p className="font-medium">
                Dashboard data unavailable
              </p>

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
              Loading platform statistics...
            </p>
          </div>
        ) : data ? (
          <>
            {/* Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total users"
                value={data.users.total}
                subtitle="All registered platform accounts"
                icon={Users}
              />

              <StatCard
                title="Active users"
                value={data.users.active}
                subtitle="Accounts currently active"
                icon={UserCheck}
              />

              <StatCard
                title="Inactive users"
                value={data.users.inactive}
                subtitle="Accounts currently deactivated"
                icon={UserX}
              />

              <StatCard
                title="Total assessments"
                value={data.assessments.total}
                subtitle="All website assessments in the database"
                icon={ClipboardList}
              />
            </section>

            {/* Assessment statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Completed assessments"
                value={data.assessments.completed}
                 subtitle="All modules completed successfully"
                 icon={CheckCircle2}
                 />

            <StatCard
             title="Partial assessments"
             value={data.assessments.partial}
               subtitle="Some assessment modules failed"
               icon={Activity}
               />

             <StatCard
              title="Failed assessments"
              value={data.assessments.failed}
              subtitle="All assessment modules failed"
              icon={AlertCircle}
              />

            <StatCard
              title="Average security score"
              value={
              averageScore === null
              ? "N/A"
              : `${averageScore}/100`
              }
              subtitle={`${data.security.scored_assessments} assessments included`}
              icon={TrendingUp}
             />
            </section>

            {/* Assessment overview */}
<section className="grid gap-6 xl:grid-cols-2">

  {/* Status distribution */}
  <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
    <div className="flex items-center gap-2">
      <ClipboardList size={19} className="text-violet-300" />

      <h2 className="text-lg font-semibold text-white">
        Assessment status breakdown
      </h2>
    </div>

    <p className="mt-1 text-sm text-slate-400">
      Distribution of all saved assessments.
    </p>

    <div className="mt-6 space-y-5">
      {assessmentStatuses.map((status) => {
        const percentage =
          data.assessments.total > 0
            ? (status.count / data.assessments.total) * 100
            : 0;

        return (
          <div key={status.name}>
            <div className="mb-2 flex items-center justify-between">
              <span className={`text-sm font-medium ${status.text}`}>
                {status.name}
              </span>

              <span className="text-sm text-white">
                {status.count}
                <span className="ml-2 text-slate-500">
                  {percentage.toFixed(1)}%
                </span>
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full ${status.color}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  </div>

  {/* Activity chart */}
  <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-2">
          <CalendarDays size={19} className="text-violet-300" />

          <h2 className="text-lg font-semibold text-white">
            Assessment activity
          </h2>
        </div>

        <p className="mt-1 text-sm text-slate-400">
          Daily assessments across the platform.
        </p>
      </div>

      <div className="flex rounded-lg border border-slate-700 p-1">
        {([7, 30] as const).map((days) => (
          <button
            key={days}
            type="button"
            onClick={() => setActivityDays(days)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activityDays === days
                ? "bg-violet-500 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {days} days
          </button>
        ))}
      </div>
    </div>

    <div className="mt-6">
      <p className="text-3xl font-semibold text-white">
        {activityTotal}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Assessments in the last {activityDays} days
      </p>
    </div>

    <div className="mt-6">
      <ActivityChart
        activity={data.daily_activity}
        days={activityDays}
      />
    </div>
  </div>
</section>
            {/* Risk distribution */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex items-center gap-2">
                <ShieldAlert size={19} className="text-violet-300" />

                <h2 className="text-lg font-semibold text-white">
                  Platform risk distribution
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-400">
                Risk levels across all saved assessments.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {riskLevels.map((risk) => (
                  <div
                    key={risk.name}
                    className={`rounded-xl border ${risk.border} ${risk.background} p-5`}
                  >
                    <p className={`text-sm ${risk.color}`}>
                      {risk.name} risk
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-white">
                      {risk.count}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Assessments
                    </p>
                  </div>
                ))}
              </div>

              {riskDistribution.Unavailable !== undefined && (
                <p className="mt-4 text-xs text-slate-500">
                  Unavailable risk: {riskDistribution.Unavailable}
                </p>
              )}
            </section>

            {/* Recent activity */}
            <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-800 px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <Clock size={18} className="text-violet-300" />

                    <h2 className="text-lg font-semibold text-white">
                      Recent platform activity
                    </h2>
                  </div>

                  <p className="mt-1 text-sm text-slate-400">
                    Latest website assessments performed by platform users.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/admin/assessments")}
                  className="inline-flex items-center gap-2 self-start text-sm font-medium text-violet-300 hover:text-violet-200"
                >
                  All assessments
                  <ArrowRight size={15} />
                </button>
              </div>

              {data.recent_activity.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  No platform activity available yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left">
                    <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-5 py-4 font-medium">Target</th>
                        <th className="px-5 py-4 font-medium">Performed by</th>
                        <th className="px-5 py-4 font-medium">Risk</th>
                        <th className="px-5 py-4 font-medium">Score</th>
                        <th className="px-5 py-4 font-medium">Date</th>
                        <th className="px-5 py-4 text-right font-medium">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {data.recent_activity.map((scan) => (
                        <ActivityRow
                          key={scan.scan_id}
                          scan={scan}
                          onView={(id) =>
                            navigate(`/scan/${id}/results`)
                          }
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Quick actions */}
            <section className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => navigate("/admin/users")}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-left transition hover:border-violet-500"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
                    <Users size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      User Management
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      View and manage platform accounts.
                    </p>
                  </div>
                </div>

                <ArrowRight size={19} className="text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/assessments")}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-left transition hover:border-violet-500"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
                    <ClipboardList size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      Assessment Monitoring
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      Monitor all platform assessments.
                    </p>
                  </div>
                </div>

                <ArrowRight size={19} className="text-slate-400" />
              </button>
            </section>
          </>
        ) : null}
      </div>
    </PageContainer>
  );
}