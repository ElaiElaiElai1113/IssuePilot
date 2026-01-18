import type { AuthState } from "../../hooks/useAuth";

type AuthPanelProps = {
  auth: AuthState;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onEmailSignIn: () => void;
  onEmailSignUp: () => void;
  onGoogleSignIn: () => void;
};

export const AuthPanel = ({
  auth,
  onEmailChange,
  onPasswordChange,
  onEmailSignIn,
  onEmailSignUp,
  onGoogleSignIn,
}: AuthPanelProps) => (
  <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
    <h3 className="text-lg font-semibold text-ink-900">Access control</h3>
    <p className="mt-2 text-sm text-ink-700">
      Connect IssuePilot to Supabase. Sign in to unlock workspace data and team
      workflows.
    </p>
    <div className="mt-5 space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs uppercase tracking-[0.3em] text-ink-600">
          Email
          <input
            type="email"
            value={auth.email}
            onChange={(event) => onEmailChange(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
            placeholder="you@issuepilot.app"
          />
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-ink-600">
          Password
          <input
            type="password"
            value={auth.password}
            onChange={(event) => onPasswordChange(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
            placeholder="••••••••"
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          className="rounded-full bg-ink-900 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-60"
          onClick={onEmailSignIn}
          disabled={auth.busy || !auth.email || !auth.password}
        >
          Sign in
        </button>
        <button
          className="rounded-full border border-ink-900 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-ink-900 disabled:opacity-60"
          onClick={onEmailSignUp}
          disabled={auth.busy || !auth.email || !auth.password}
        >
          Sign up
        </button>
        <button
          className="rounded-full border border-fog-300 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-widest text-ink-700 disabled:opacity-60"
          onClick={onGoogleSignIn}
          disabled={auth.busy}
        >
          Continue with Google
        </button>
      </div>
      {auth.message && <p className="text-xs text-ink-600">{auth.message}</p>}
    </div>
  </div>
);
