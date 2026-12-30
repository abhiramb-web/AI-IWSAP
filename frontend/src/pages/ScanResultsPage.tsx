import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  FileSearch,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import {
  getSavedScan,
  type BackendAssessmentResult,
  type BackendFinding,
  type ModuleResult,
} from "../services/scanApi";
import { ApiRequestError } from "../services/api";

function normalizeSeverity(severity: string): string {
  const normalized = severity.toLowerCase();

  if (
    ["critical", "high", "medium", "low", "informational"].includes(
      normalized
    )
  ) {
    return normalized;
  }

  return "informational";
}

function severityClasses(severity: string): string {
  switch (normalizeSeverity(severity)) {
    case "critical":
      return "border-red-500/30 bg-red-500/10 text-red-300";
    case "high":
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";
    case "medium":
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
    case "low":
      return "border-blue-500/30 bg-blue-500/10 text-blue-300";
    default:
      return "border-slate-600 bg-slate-800 text-slate-300";
  }
}

function statusLabel(status: string): string {
  switch (status) {
    case "completed":
      return "Completed";
    case "partial":
      return "Partially completed";
    case "failed":
      return "Failed";
    default:
      return status;
  }
}
function formatAssessmentDate(date: string | null | undefined): string {
  if (!date) return "Unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unavailable";
  }

  return parsedDate.toLocaleString();
}

function ModuleStatus({ module }: { module: ModuleResult }) {
  const completed = module.status === "completed";

  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
      <div className="flex min-w-0 items-start gap-3">
        {completed ? (
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-emerald-400"
          />
        ) : (
          <XCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-400"
          />
        )}

        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-200">
            {module.module}
          </p>

          {!completed && module.error && (
            <p className="mt-1 text-xs leading-5 text-red-300">
              {module.error}
            </p>
          )}
        </div>
      </div>

      <span className="shrink-0 text-xs text-slate-400">
        {completed ? `${module.findings_count} findings` : "Failed"}
      </span>
    </div>
  );
}

function FindingCard({ finding }: { finding: BackendFinding }) {
  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${severityClasses(
            finding.severity
          )}`}
        >
          {finding.severity}
        </span>

        <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-400">
          {finding.module}
        </span>
      </div>

      <h3 className="mt-3 text-base font-semibold text-white">
        {finding.title}
      </h3>

      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-400">
        {finding.description}
      </p>

      {finding.evidence && (
        <div className="mt-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
            Evidence
          </h4>

          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs leading-5 text-slate-400">
            {finding.evidence}
          </pre>
        </div>
      )}

      {finding.impact && (
        <div className="mt-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
            Potential impact
          </h4>

          <p className="mt-1 text-sm leading-6 text-slate-400">
            {finding.impact}
          </p>
        </div>
      )}

      {finding.recommendation && (
        <div className="mt-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
            Recommendation
          </h4>

          <p className="mt-1 text-sm leading-6 text-slate-400">
            {finding.recommendation}
          </p>
        </div>
      )}
    </article>
  );
}

function LoadingResults() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
      <LoaderCircle
        size={36}
        className="animate-spin text-violet-400"
      />

      <h1 className="mt-5 text-xl font-semibold text-white">
        Loading assessment results
      </h1>

      <p className="mt-2 text-sm text-slate-400">
        Retrieving the saved assessment from the database.
      </p>
    </div>
  );
}

export function ScanResultsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const location = useLocation();
  const { scanId } = useParams<{ scanId: string }>();

  const navigationAssessment = (
    location.state as { assessment?: BackendAssessmentResult } | null
  )?.assessment;

  const [assessment, setAssessment] =
    useState<BackendAssessmentResult | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAssessment() {
      setLoading(true);
      setError("");

      try {
        if (!scanId || scanId === "current") {
          if (!navigationAssessment) {
            throw new Error(
              "No assessment ID or assessment data was provided."
            );
          }

          if (!cancelled) {
            setAssessment(navigationAssessment);
          }

          return;
        }

        const parsedScanId = Number(scanId);

        if (
          !Number.isSafeInteger(parsedScanId) ||
          parsedScanId <= 0
        ) {
          throw new Error("The assessment ID is invalid.");
        }

        // Retrieve the saved assessment, including findings and module results.
        // This also works after refreshing or directly opening the URL.
        const savedScan = await getSavedScan(parsedScanId);

        if (cancelled) {
          return;
        }

        setAssessment({
          scan_id: savedScan.scan_id,
          target_url: savedScan.target_url,
          status: savedScan.status,
          score_status: savedScan.score_status,
          security_score: savedScan.security_score,
          risk_level: savedScan.risk_level,
          finding_counts: savedScan.finding_counts,
          total_findings: savedScan.total_findings,
          modules_completed: savedScan.modules_completed,
          modules_failed: savedScan.modules_failed,
          findings: savedScan.findings,
          module_results: savedScan.module_results,

          created_at: savedScan.created_at,
          display_scan_number: savedScan.display_scan_number,
          performed_by_name: savedScan.performed_by_name,
          performed_by_email: savedScan.performed_by_email,
        });
      } catch (requestError) {
        if (cancelled) {
          return;
        }

        if (requestError instanceof ApiRequestError) {
          setError(requestError.message);
        } else if (requestError instanceof Error) {
          setError(requestError.message);
        } else {
          setError("Unable to load this assessment.");
        }

        setAssessment(null);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadAssessment();

    return () => {
      cancelled = true;
    };
  }, [scanId, navigationAssessment]);

  if (loading) {
    return <LoadingResults />;
  }

  if (!assessment) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
        <FileSearch size={32} className="text-violet-400" />

        <h1 className="mt-4 text-2xl font-semibold text-white">
          Assessment results unavailable
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          {error ||
            "The requested assessment could not be retrieved."}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/history")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <ArrowLeft size={16} />
            Back to scan history
          </button>

          <button
            type="button"
            onClick={() => navigate("/scan/new")}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Start a new assessment
          </button>
        </div>
      </div>
    );
  }

  const counts = assessment.finding_counts ?? {};

  const scoreAvailable =
    assessment.score_status === "available" &&
    typeof assessment.security_score === "number";

  const severityCounts = [
    { label: "Critical", value: counts.Critical ?? 0 },
    { label: "High", value: counts.High ?? 0 },
    { label: "Medium", value: counts.Medium ?? 0 },
    { label: "Low", value: counts.Low ?? 0 },
    { label: "Informational", value: counts.Informational ?? 0 },
  ];

  const isFailed = assessment.status === "failed";
  const isPartial = assessment.status === "partial";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <div>
        <button
          type="button"
          onClick={() => navigate("/history")}
          className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to scan history
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-violet-300">
              <ShieldCheck size={17} />
              Security assessment report
            </div>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              Assessment Results
            </h1>

            <p className="mt-3 break-all text-sm text-slate-400">
              {assessment.target_url}
            </p>

            {assessment.scan_id !== undefined && (
             <p className="mt-1 text-xs text-slate-500">
              Saved scan #
              {isAdmin
                ? assessment.scan_id
                : assessment.display_scan_number ?? assessment.scan_id}
            </p>
          )}

            {isAdmin && (
              <div className="mt-4 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
                <h3 className="text-sm font-semibold text-violet-300">
                   Assessment Information
               </h3>

              <div className="mt-3 space-y-2 text-sm">
              <p className="text-slate-300">
             <span className="text-slate-500">Performed by: </span>
             {assessment.performed_by_name || "Unknown user"}
             </p>

             <p className="break-all text-slate-300">
             <span className="text-slate-500">Email: </span>
             {assessment.performed_by_email || "Unavailable"}
             </p>

            <p className="text-slate-300">
            <span className="text-slate-500">Assessment date: </span>
            {formatAssessmentDate(assessment.created_at)}
            </p>
          </div>
         </div>
      )}

          </div>

          <span
            className={`rounded-full border px-3 py-1.5 text-sm ${
              isFailed
                ? "border-red-500/30 bg-red-500/10 text-red-300"
                : isPartial
                  ? "border-yellow-500/30 bg-yellow-500/10 text-yellow-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {statusLabel(assessment.status)}
          </span>
        </div>
      </div>

      {(isPartial || isFailed) && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4"
        >
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-yellow-300"
          />

          <div>
            <p className="text-sm font-semibold text-yellow-200">
              {isFailed
                ? "The assessment could not be completed."
                : "The assessment is incomplete."}
            </p>

            <p className="mt-1 text-sm leading-6 text-yellow-100/80">
              {isFailed
                ? "All assessment modules failed. No security score is available."
                : `${assessment.modules_failed} module(s) failed. The results below contain only findings from modules that completed successfully. A complete security score is unavailable.`}
            </p>
          </div>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-sm text-slate-400">
            Project-defined Security Score
          </p>

          <p className="mt-3 text-4xl font-semibold text-white">
            {scoreAvailable
              ? `${assessment.security_score}/100`
              : "N/A"}
          </p>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            {scoreAvailable
              ? "Based on the project's severity-weighted scoring model."
              : "A complete assessment is required for a score."}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-sm text-slate-400">Risk level</p>

          <p className="mt-3 text-2xl font-semibold capitalize text-white">
            {assessment.risk_level ?? "Unavailable"}
          </p>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            {scoreAvailable
              ? "Derived from the project's scoring thresholds."
              : "Risk level is withheld for this incomplete assessment."}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-sm text-slate-400">Total findings</p>

          <p className="mt-3 text-4xl font-semibold text-white">
            {assessment.total_findings}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Findings from completed modules
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-sm text-slate-400">Modules completed</p>

          <p className="mt-3 text-4xl font-semibold text-white">
            {assessment.modules_completed}/
            {assessment.modules_completed + assessment.modules_failed}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {assessment.modules_failed} module(s) failed
          </p>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-white">
          Findings by severity
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {severityCounts.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-slate-900/50 p-4"
            >
              <p className="text-sm text-slate-400">{item.label}</p>

              <p className="mt-2 text-2xl font-semibold text-white">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-white">
            Assessment modules
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Results from each of the eight security checks.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {assessment.module_results.map((module) => (
            <ModuleStatus key={module.module} module={module} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-white">
            Security findings
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Review the evidence and recommendations returned by the
            assessment engine.
          </p>
        </div>

        {assessment.findings.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center">
            {isFailed ? (
              <CircleAlert
                size={32}
                className="mx-auto text-yellow-300"
              />
            ) : (
              <CheckCircle2
                size={32}
                className="mx-auto text-emerald-400"
              />
            )}

            <h3 className="mt-3 text-lg font-semibold text-white">
              {isFailed
                ? "No findings could be collected"
                : "No findings were returned"}
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {isFailed
                ? "All modules failed, so the absence of findings does not indicate that the target is secure."
                : isPartial
                  ? "Some modules completed without returning findings. Review the module statuses above."
                  : "The completed modules did not report any findings. This does not guarantee that the website is secure."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {assessment.findings.map((finding) => (
              <FindingCard key={finding.id} finding={finding} />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
        <div className="flex items-start gap-3">
          <ExternalLink
            size={18}
            className="mt-0.5 shrink-0 text-slate-400"
          />

          <div>
            <h2 className="text-sm font-semibold text-slate-200">
              Understanding these results
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              This report covers only the checks performed by AI-IWSAP.
              The security score is defined by this project and is not a
              universal industry rating. Individual findings require
              context and verification. This assessment is not a substitute
              for a comprehensive security audit or penetration test.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate("/history")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
        >
          <ArrowLeft size={16} />
          Scan history
        </button>

        <button
          type="button"
          onClick={() => navigate("/scan/new")}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <RefreshCw size={16} />
          New assessment
        </button>
      </div>
    </div>
  );
}