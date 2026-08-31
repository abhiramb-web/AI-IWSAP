import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-critical-muted text-critical">
        <ShieldAlert size={22} strokeWidth={1.75} />
      </div>
      <h1 className="font-display text-2xl font-semibold text-ink">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-muted">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-strong"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
