import { Link } from "react-router-dom";
import { ShieldHalf } from "lucide-react";

// Minimal placeholder. The full marketing landing page (hero, features,
// how-it-works, authorization notice, etc.) is built in Phase 3.
export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
        <ShieldHalf size={22} strokeWidth={1.75} />
      </div>
      <h1 className="font-display text-2xl font-semibold text-ink">AI-IWSAP</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-muted">
        AI Intelligent Web Security Assessment Platform. The full landing
        page is built in Phase 3.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/login"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-strong"
        >
          Log in
        </Link>
        <Link
          to="/dashboard"
          className="rounded-md border border-border-strong px-4 py-2 text-sm font-medium text-ink hover:bg-surface-hover"
        >
          View dashboard
        </Link>
      </div>
    </div>
  );
}
