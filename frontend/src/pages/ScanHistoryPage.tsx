import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  History,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";
import { useAuth } from "../context/AuthContext";
import { ApiRequestError } from "../services/api";
import {
  getScanHistory,
  type ScanHistoryItem,
} from "../services/scanApi";

const PAGE_SIZE = 20;

function riskClasses(riskLevel: string | null): string {
  switch (riskLevel?.toLowerCase()) {
    case "critical":
      return "border-red-500/30 bg-red-500/10 text-red-300";

    case "high":
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";

    case "moderate":
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";

    case "low":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";

    default:
      return "border-slate-600 bg-slate-800 text-slate-300";
  }
}

function statusClasses(status: string): string {
  switch (status.toLowerCase()) {
    case "completed":
      return "text-emerald-300";

    case "partial":
      return "text-yellow-300";

    case "failed":
      return "text-red-300";

    default:
      return "text-slate-300";
  }
}

function formatDate(value: string | null): string {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

interface ScanRowProps {
  scan: ScanHistoryItem;
  onView: (scanId: number) => void;
  isAdmin: boolean;
}

function ScanRow({
  scan,
  onView,
  isAdmin,
}: ScanRowProps) {
    const displayScanNumber = isAdmin
    ? scan.scan_id
     : (scan.display_scan_number ?? scan.scan_id);
  const displayStatus =
    scan.status === "partial"
      ? "Partially completed"
      : scan.status.charAt(0).toUpperCase() +
        scan.status.slice(1);

  return (
    <tr className="border-b border-slate-800 transition hover:bg-slate-900/60">
      {/* Target website */}
      <td className="px-5 py-4">
        <div className="max-w-xs">
          <p
            className="truncate text-sm font-medium text-slate-100"
            title={scan.target_url}
          >
            {scan.target_url}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Scan #{displayScanNumber}
          </p>
        </div>
      </td>

      {/* Admin-only user information */}
      {isAdmin && (
        <>
          <td className="px-5 py-4">
            <p className="text-sm font-medium text-slate-200">
              {scan.performed_by_name || "Legacy Scan"}
            </p>
          </td>

          <td className="px-5 py-4 text-sm text-slate-400">
            {scan.performed_by_email || "—"}
          </td>
        </>
      )}

      {/* Security score */}
      <td className="px-5 py-4">
        {scan.security_score !== null ? (
          <div className="flex items-center gap-2">
            <ShieldCheck
              size={16}
              className="text-violet-300"
            />

            <span className="font-semibold text-white">
              {scan.security_score}/100
            </span>
          </div>
        ) : (
          <span className="text-sm text-slate-500">
            Unavailable
          </span>
        )}
      </td>

      {/* Risk level */}
      <td className="px-5 py-4">
        {scan.risk_level ? (
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${riskClasses(
              scan.risk_level
            )}`}
          >
            {scan.risk_level}
          </span>
        ) : (
          <span className="text-sm text-slate-500">
            Unavailable
          </span>
        )}
      </td>

      {/* Assessment status */}
      <td className="px-5 py-4">
        <span className={statusClasses(scan.status)}>
          {displayStatus}
        </span>
      </td>

      {/* Findings */}
      <td className="px-5 py-4 text-sm text-slate-300">
        {scan.total_findings}
      </td>

      {/* Date */}
      <td className="px-5 py-4 text-sm text-slate-400">
        {formatDate(scan.created_at)}
      </td>

      {/* View results */}
      <td className="px-5 py-4 text-right">
        <button
          type="button"
          onClick={() => onView(scan.scan_id)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-violet-500 hover:bg-violet-500/10"
          aria-label={`View results for scan ${displayScanNumber}`}
        >
          View
          <ExternalLink size={14} />
        </button>
      </td>
    </tr>
  );
}

export function ScanHistoryPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [scans, setScans] = useState<ScanHistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(
    async (
      currentOffset: number,
      manualRefresh = false
    ) => {
      if (manualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const response = await getScanHistory(
          PAGE_SIZE,
          currentOffset
        );

        setScans(response.items);
        setTotal(response.total);

        // Keep the page offset synchronized with the API.
        setOffset(response.offset);
      } catch (err) {
        const message =
          err instanceof ApiRequestError
            ? err.message
            : "Could not load scan history. Check your backend connection.";

        setError(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadHistory(offset);
  }, [loadHistory, offset]);

  function openScan(scanId: number) {
    navigate(`/scan/${scanId}/results`);
  }

  function goToPreviousPage() {
    setOffset((currentOffset) =>
      Math.max(0, currentOffset - PAGE_SIZE)
    );
  }

  function goToNextPage() {
    setOffset((currentOffset) => currentOffset + PAGE_SIZE);
  }

  const previousPage = offset > 0;
  const nextPage = offset + PAGE_SIZE < total;

  const completedCount = scans.filter(
    (scan) => scan.status === "completed"
  ).length;

  const firstItem =
    total === 0 ? 0 : offset + 1;

  const lastItem = Math.min(
    offset + scans.length,
    total
  );

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Page header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-violet-300">
              <History size={17} />
              Assessment records
            </div>

            <h1 className="text-2xl font-semibold text-white sm:text-3xl">
              Scan History
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              {isAdmin
                ? "Review all website security assessments and the users who performed them."
                : "Review your previous website security assessments and their results."}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              void loadHistory(offset, true)
            }
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {/* Summary cards */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
            <p className="text-sm text-slate-400">
              Total saved scans
            </p>

            <p className="mt-2 text-3xl font-semibold text-white">
              {total}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
            <p className="text-sm text-slate-400">
              Scans on this page
            </p>

            <p className="mt-2 text-3xl font-semibold text-white">
              {scans.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
            <p className="text-sm text-slate-400">
              Assessments completed
            </p>

            <p className="mt-2 text-3xl font-semibold text-white">
              {completedCount}
            </p>
          </div>
        </section>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="font-medium">
                Unable to load scan history
              </p>

              <p className="mt-1">{error}</p>

              <button
                type="button"
                onClick={() => void loadHistory(offset)}
                className="mt-3 font-medium underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Scan history table */}
        <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div>
              <h2 className="font-semibold text-white">
                Previous assessments
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {total === 0
                  ? "No saved assessments"
                  : `Showing ${firstItem}–${lastItem} of ${total}`}
              </p>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-400">
              Loading scan history...
            </div>
          ) : scans.length === 0 && !error ? (
            /* Empty state */
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <div className="mb-4 rounded-xl bg-slate-900 p-4 text-slate-400">
                <History size={26} />
              </div>

              <h3 className="font-semibold text-white">
                No scans yet
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-400">
                Run a website security assessment to see its results here.
              </p>

              <button
                type="button"
                onClick={() => navigate("/scan/new")}
                className="mt-5 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Start a scan
              </button>
            </div>
          ) : scans.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">
                      Target
                    </th>

                    {/* Admin-only columns */}
                    {isAdmin && (
                      <>
                        <th className="px-5 py-3 font-medium">
                          Performed By
                        </th>

                        <th className="px-5 py-3 font-medium">
                          User Email
                        </th>
                      </>
                    )}

                    <th className="px-5 py-3 font-medium">
                      Score
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Risk
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Status
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Findings
                    </th>

                    <th className="px-5 py-3 font-medium">
                      Date
                    </th>

                    <th className="px-5 py-3 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {scans.map((scan) => (
                    <ScanRow
                      key={scan.scan_id}
                      scan={scan}
                      onView={openScan}
                      isAdmin={isAdmin}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {/* Pagination */}
          {!loading && total > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-slate-800 px-5 py-4">
              <p className="text-xs text-slate-500">
                Page {Math.floor(offset / PAGE_SIZE) + 1} of{" "}
                {Math.ceil(total / PAGE_SIZE)}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!previousPage || loading}
                  onClick={goToPreviousPage}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={15} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!nextPage || loading}
                  onClick={goToNextPage}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}