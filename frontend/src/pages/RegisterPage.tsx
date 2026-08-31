import { Link } from "react-router-dom";
import { ShieldHalf } from "lucide-react";

// Minimal placeholder. The real registration form and Flask auth
// integration are built in Phase 4.
export function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-accent-muted text-accent-strong">
        <ShieldHalf size={22} strokeWidth={1.75} />
      </div>
      <h1 className="font-display text-xl font-semibold text-ink">Create account</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-muted">
        The registration form and POST /api/auth/register integration are
        built in Phase 4.
      </p>
      <Link to="/login" className="mt-6 text-sm font-medium text-accent-strong hover:underline">
        Already have an account? Log in
      </Link>
    </div>
  );
}
