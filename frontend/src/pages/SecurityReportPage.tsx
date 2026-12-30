import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  FileText,
  Download,
  Printer,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import { api } from "../services/api";

import {
  getSavedScan,
  getScanHistory,
  type SavedScanDetails,
  type ScanHistoryItem,
} from "../services/scanApi";

export function SecurityReportPage() {
  const { scanId } = useParams();
  const navigate = useNavigate();

  // ============================================
  // STATES
  // ============================================

  const [scan, setScan] = useState<SavedScanDetails | null>(null);

  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  const [downloadError, setDownloadError] = useState("");
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // ============================================
  // LOAD SAVED SCAN
  // ============================================

  const loadScan = useCallback(async () => {
    if (!scanId || !/^\d+$/.test(scanId) || Number(scanId) <= 0) {
      setError("Invalid scan ID.");
      setLoading(false);
      setScan(null);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await getSavedScan(Number(scanId));
      setScan(response);
    } catch (err) {
      setScan(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load security assessment."
      );
    } finally {
      setLoading(false);
    }
  }, [scanId]);

  useEffect(() => {
    void loadScan();
  }, [loadScan]);

  // ============================================
  // LOAD ASSESSMENT HISTORY
  // ============================================

  useEffect(() => {
    const loadHistory = async () => {
      setHistoryLoading(true);
      setHistoryError("");

      try {
        const response = await getScanHistory(100, 0);
        setScanHistory(response.items);
      } catch (err) {
        setHistoryError(
          err instanceof Error
            ? err.message
            : "Unable to load assessment history."
        );
      } finally {
        setHistoryLoading(false);
      }
    };

    void loadHistory();
  }, []);

  // ============================================
  // DOWNLOAD PDF
  // ============================================

  const downloadPDF = async () => {
    if (!scan) {
      setDownloadError("Assessment information is unavailable.");
      return;
    }

    setDownloading(true);
    setDownloadError("");
    setDownloadSuccess(false);

    try {
      const currentScanId = scan.scan_id;

      const blob = await api.getBlob(
        `/scans/${currentScanId}/report`
      );

      if (blob.size === 0) {
        throw new Error("The generated PDF is empty.");
      }

      const pdfBlob = new Blob([blob], {
        type: "application/pdf",
      });

      const downloadUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `AI-IWSAP-Scan-${scan.display_scan_number ?? currentScanId}-Report.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);

      setDownloadSuccess(true);

      window.setTimeout(() => {
        setDownloadSuccess(false);
      }, 4000);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : "Unable to download PDF report."
      );
    } finally {
      setDownloading(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-white">
        <Loader2 className="h-10 w-10 animate-spin text-violet-500" />

        <h2 className="text-xl font-semibold">
          Preparing Security Report
        </h2>

        <p className="text-sm text-slate-400">
          Loading saved assessment information...
        </p>
      </div>
    );
  }

  // ============================================
  // ERROR STATE
  // ============================================

  if (error || !scan) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-200">
          <AlertCircle className="mb-3 h-10 w-10 text-red-400" />

          <h2 className="text-xl font-semibold">
            Unable to Load Security Report
          </h2>

          <p className="mt-2 text-sm">
            {error || "Assessment information was not found."}
          </p>

          <button
            onClick={() => void loadScan()}
            className="mt-5 flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <Link
            to="/history"
            className="mt-4 inline-block text-sm text-red-200 underline hover:text-white"
          >
            Return to Scan History
          </Link>
        </div>
      </div>
    );
  }

  // ============================================
  // REPORT INFORMATION
  // ============================================

  const date = scan.created_at
    ? new Date(scan.created_at).toLocaleString()
    : "Date unavailable";
  const displayScanNumber =
     scan.display_scan_number ?? scan.scan_id;

  const findings = scan.findings ?? [];

  const riskColor =
    scan.risk_level?.toLowerCase() === "low"
      ? "text-emerald-400"
      : scan.risk_level?.toLowerCase() === "moderate"
      ? "text-yellow-400"
      : scan.risk_level?.toLowerCase() === "high" ||
        scan.risk_level?.toLowerCase() === "critical"
      ? "text-red-400"
      : "text-slate-300";

  const selectedScanExists = scanHistory.some(
    (item) => item.scan_id === scan.scan_id
  );

  // ============================================
  // MAIN REPORT PAGE
  // ============================================

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">

      {/* ASSESSMENT SELECTOR */}

      <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-5">
        <div className="mb-3">
          <h2 className="font-semibold text-white">
            Select Assessment
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Choose a previous assessment to view, download or print its report.
          </p>
        </div>

        {historyLoading ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your assessments...
          </div>
        ) : historyError ? (
          <p className="text-sm text-red-400">
            {historyError}
          </p>
        ) : scanHistory.length === 0 ? (
          <p className="text-sm text-slate-400">
            No saved assessments found.
          </p>
        ) : (
          <select
            value={String(scan.scan_id)}
            onChange={(event) => {
              const selectedId = event.target.value;

              if (
                selectedId &&
                selectedId !== String(scan.scan_id)
              ) {
                navigate(`/reports/${selectedId}`);
              }
            }}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
          >
            {!selectedScanExists && (
              <option value={String(scan.scan_id)}>
                Currently viewing Scan #{displayScanNumber}
              </option>
            )}

            {scanHistory.map((item) => (
              <option
                key={item.scan_id}
                value={String(item.scan_id)}
              >
                {`Scan #${item.display_scan_number ?? item.scan_id} | ${item.target_url} | ${
                  item.security_score !== null
                    ? `${item.security_score}/100`
                    : "N/A"
                } | ${item.risk_level ?? "Unknown"} | ${
                  item.created_at
                    ? new Date(item.created_at).toLocaleDateString()
                    : "Date unavailable"
                }`}
              </option>
            ))}
          </select>
        )}
      </section>

      {/* ACTION BAR */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <Link
          to={`/scan/${scan.scan_id}/results`}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-violet-400"
        >
          <ArrowLeft size={17} />
          Back to Security Results
        </Link>

        <div className="flex flex-wrap gap-2">

          <button
            onClick={() => void loadScan()}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={downloadPDF}
            disabled={downloading}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {downloading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}

            {downloading ? "Downloading..." : "Download PDF"}
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-700"
          >
            <Printer size={16} />
            Print Report
          </button>

        </div>
      </div>

      {/* DOWNLOAD STATUS */}

      {downloadSuccess && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          <CheckCircle size={18} />
          PDF report downloaded successfully.
        </div>
      )}

      {downloadError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          <AlertCircle size={18} />
          {downloadError}
        </div>
      )}

      {/* REPORT HEADER */}

      <header className="rounded-2xl bg-gradient-to-r from-indigo-700 to-purple-700 p-6 text-white shadow-lg md:p-8">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-white/15 p-3">
            <FileText size={30} />
          </div>

          <div>
            <p className="text-sm text-indigo-100">
              AI-IWSAP
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">
              Website Security Assessment Report
            </h1>
          </div>

        </div>

        <p className="mt-4 text-sm text-indigo-100">
          Official assessment summary for Scan #{displayScanNumber}
        </p>

        <p className="mt-2 break-all text-sm font-medium">
          {scan.target_url}
        </p>

        <div className="mt-5 flex flex-wrap gap-3 text-xs">

          <span className="rounded-full bg-white/15 px-3 py-2">
            <ShieldCheck className="mr-1 inline" size={14} />
            Assessment-based report
          </span>

          <span className="rounded-full bg-white/15 px-3 py-2">
            <FileText className="mr-1 inline" size={14} />
            {findings.length} Findings
          </span>

        </div>
      </header>

      {/* ASSESSMENT INFORMATION */}

      <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-6">

        <h2 className="mb-5 text-lg font-semibold text-white">
          Assessment Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Assessment Number
            </p>

            <p className="mt-1 font-semibold text-white">
              #{displayScanNumber}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Assessment Date
            </p>

            <p className="mt-1 font-semibold text-white">
              {date}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Assessment Status
            </p>

            <p className="mt-1 font-semibold capitalize text-emerald-400">
              {scan.status}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Target Website
            </p>

            <p className="mt-1 break-all font-semibold text-white">
              {scan.target_url}
            </p>
          </div>

        </div>
      </section>

      {/* SECURITY SUMMARY */}

      <section>

        <h2 className="mb-4 text-lg font-semibold text-white">
          Security Summary
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-5">
            <p className="text-sm text-slate-400">
              Security Score
            </p>

            <p className="mt-2 text-3xl font-bold text-white">
              {scan.security_score !== null
                ? `${scan.security_score}/100`
                : "N/A"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-5">
            <p className="text-sm text-slate-400">
              Risk Level
            </p>

            <p className={`mt-2 text-2xl font-bold ${riskColor}`}>
              {scan.risk_level ?? "Unavailable"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-5">
            <p className="text-sm text-slate-400">
              Total Findings
            </p>

            <p className="mt-2 text-3xl font-bold text-white">
              {scan.total_findings}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-5">
            <p className="text-sm text-slate-400">
              Modules Completed
            </p>

            <p className="mt-2 text-3xl font-bold text-white">
              {scan.modules_completed}/8
            </p>
          </div>

        </div>
      </section>

      {/* SECURITY FINDINGS */}

      <section className="space-y-4">

        <h2 className="text-lg font-semibold text-white">
          Security Findings
        </h2>

        {findings.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-8 text-center text-slate-400">
            No security findings were recorded for this assessment.
          </div>
        ) : (
          findings.map((finding, index) => (
            <article
              key={finding.id}
              className="rounded-xl border border-slate-800 bg-slate-950/50 p-5"
            >

              <div className="mb-3 flex flex-wrap items-center gap-2">

                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                  {finding.severity}
                </span>

                <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                  {finding.module}
                </span>

              </div>

              <h3 className="font-semibold text-white">
                {index + 1}. {finding.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {finding.description}
              </p>

              {finding.evidence && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Evidence
                  </p>

                  <p className="mt-1 break-words rounded-lg bg-slate-900 p-3 text-sm text-slate-300">
                    {finding.evidence}
                  </p>
                </div>
              )}

              {finding.impact && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Potential Impact
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {finding.impact}
                  </p>
                </div>
              )}

              {finding.recommendation && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Recommendation
                  </p>

                  <p className="mt-1 text-sm text-slate-300">
                    {finding.recommendation}
                  </p>
                </div>
              )}

            </article>
          ))
        )}

      </section>

      {/* ASSESSMENT MODULES */}

      <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-6">

        <h2 className="mb-4 text-lg font-semibold text-white">
          Assessment Modules
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">

          {(scan.module_results ?? []).map((module) => (
            <div
              key={module.module}
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 p-4"
            >

              <div>
                <p className="font-medium text-white">
                  {module.module}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {module.findings_count} findings
                </p>
              </div>

              <span
                className={
                  module.status === "completed"
                    ? "text-sm font-medium text-emerald-400"
                    : "text-sm font-medium text-red-400"
                }
              >
                {module.status === "completed"
                  ? "Completed"
                  : "Failed"}
              </span>

            </div>
          ))}

        </div>
      </section>

      {/* SECURITY DISCLAIMER */}

      <footer className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-200">

        <h2 className="mb-2 font-semibold">
          Important Security Disclaimer
        </h2>

        This report reflects the results of the security assessment
        performed at the recorded assessment time. It does not guarantee
        that the assessed website is completely secure. Recommendations
        should be reviewed and validated before implementation.

      </footer>

    </div>
  );
}