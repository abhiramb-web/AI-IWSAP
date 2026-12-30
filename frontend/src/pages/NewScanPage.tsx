import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Globe,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { createScan } from "../services/scanApi";
import { ApiRequestError } from "../services/api";
import type { BackendAssessmentResult } from "../services/scanApi";

export function NewScanPage() {
  const navigate = useNavigate();

  const [targetUrl, setTargetUrl] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] =
    useState<BackendAssessmentResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!authorized) {
      setError(
        "Please confirm that you own the target or have explicit permission to assess it."
      );
      return;
    }

    const normalizedUrl = targetUrl.trim();

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(normalizedUrl);
    } catch {
      setError("Enter a valid website URL, such as https://example.com.");
      return;
    }

    if (
      !["http:", "https:"].includes(parsedUrl.protocol) ||
      !parsedUrl.hostname ||
      parsedUrl.username ||
      parsedUrl.password
    ) {
      setError("Enter a valid HTTP or HTTPS website URL.");
      return;
    }

    setLoading(true);

    try {
      const assessment = await createScan(normalizedUrl);

      setResult(assessment);

      // The backend saves the assessment in PostgreSQL and returns its ID.
      // Use that real ID so the saved assessment can be reopened later.
      if (typeof assessment.scan_id === "number") {
        navigate(`/scan/${assessment.scan_id}/results`, {
          state: { assessment },
        });
      } else {
        // Fallback for an assessment response without a persistent ID.
        navigate("/scan/current/results", {
          state: { assessment },
        });
      }
    } catch (requestError) {
      if (requestError instanceof ApiRequestError) {
        setError(requestError.message);
      } else if (requestError instanceof TypeError) {
        setError(
          "Unable to reach the backend. Confirm that FastAPI is running at http://127.0.0.1:8000."
        );
      } else {
        setError("The assessment could not be completed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <div>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-sm text-violet-300">
          <ShieldCheck size={16} />
          Authorized security assessment
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-white">
          New Security Assessment
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Assess observable website security configurations, review evidence
          and identify potential improvements. Only assess websites you own
          or have explicit permission to test.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="targetUrl"
              className="mb-2 block text-sm font-medium text-slate-200"
            >
              Target website URL
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4 focus-within:border-violet-500">
              <Globe size={19} className="shrink-0 text-slate-400" />

              <input
                id="targetUrl"
                name="targetUrl"
                type="url"
                inputMode="url"
                placeholder="https://example.com"
                value={targetUrl}
                onChange={(event) => setTargetUrl(event.target.value)}
                required
                maxLength={2048}
                disabled={loading}
                className="min-w-0 flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              HTTP and HTTPS URLs are supported. The backend rejects
              destinations that do not meet its safety checks.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-700 bg-slate-950/60 p-4">
            <input
              type="checkbox"
              checked={authorized}
              onChange={(event) => setAuthorized(event.target.checked)}
              disabled={loading}
              className="mt-1 size-4 accent-violet-500"
            />

            <span>
              <span className="block text-sm font-medium text-slate-200">
                I confirm that I am authorized to assess this website.
              </span>

              <span className="mt-1 block text-xs leading-5 text-slate-400">
                I own this system or have explicit permission from its owner
                to perform the requested security checks.
              </span>
            </span>
          </label>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <span>Assessment response received from the backend.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Assessing website...
              </>
            ) : (
              <>
                Start Assessment
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h2 className="text-sm font-medium text-slate-200">
            Assessment modules
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            HTTP security headers, SSL/TLS, cookies, HTTP methods, DNS,
            technology detection, robots.txt and sitemap.xml.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h2 className="text-sm font-medium text-slate-200">
            Assessment limitations
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Results reflect the checks that completed successfully. They do
            not constitute a complete penetration test or guarantee that a
            website is secure.
          </p>
        </div>
      </div>
    </div>
  );
}