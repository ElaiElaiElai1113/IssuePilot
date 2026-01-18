type SessionCardProps = {
  identity: string | null;
  isSignedIn: boolean;
  isBusy: boolean;
  onSignOut: () => void;
};

export const SessionCard = ({
  identity,
  isSignedIn,
  isBusy,
  onSignOut,
}: SessionCardProps) => (
  <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
    <h3 className="text-lg font-semibold text-ink-900">Current session</h3>
    <p className="mt-2 text-sm text-ink-700">
      {isSignedIn
        ? "You're signed in and ready to track QA workflows."
        : "No active session. Sign in to access your workspaces."}
    </p>
    <div className="mt-6 space-y-3 text-sm text-ink-700">
      <div className="rounded-2xl border border-fog-200 bg-white px-4 py-3">
        <p className="text-xs uppercase tracking-[0.3em] text-ink-600">User</p>
        <p className="mt-1 text-sm font-semibold text-ink-900">
          {identity ?? "Guest"}
        </p>
      </div>
      <div className="rounded-2xl border border-fog-200 bg-white px-4 py-3">
        <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
          Workspace access
        </p>
        <p className="mt-1 text-sm">{isSignedIn ? "Member" : "Locked"}</p>
      </div>
      <button
        className="w-full rounded-full border border-ink-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ink-900 disabled:opacity-60"
        onClick={onSignOut}
        disabled={!isSignedIn || isBusy}
      >
        Sign out
      </button>
    </div>
  </div>
);
