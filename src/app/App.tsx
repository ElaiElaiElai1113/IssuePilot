import { useAuth } from "../hooks/useAuth";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { AuthPanel } from "../features/auth/AuthPanel";
import { SessionCard } from "../features/auth/SessionCard";
import { ActivityFeed } from "../features/dashboard/ActivityFeed";
import { StatsGrid } from "../features/dashboard/StatsGrid";
import { WorkflowSnapshot } from "../features/dashboard/WorkflowSnapshot";
import { activity, kanban, stats } from "../features/dashboard/data";
import { WorkspaceMembers } from "../features/workspaces/WorkspaceMembers";
import { Sidebar } from "../layouts/Sidebar";
import { PageHeader } from "../layouts/PageHeader";

function App() {
  const {
    auth,
    identity,
    setAuth,
    handleEmailSignIn,
    handleEmailSignUp,
    handleGoogleSignIn,
    handleSignOut,
  } = useAuth();
  const workspaceState = useWorkspaces(auth.user);

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-fog-100 via-white to-fog-200 text-ink-900">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-accent-500/15 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-ink-700/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1400px]">
        <Sidebar
          workspaces={workspaceState.workspaces}
          activeWorkspaceId={workspaceState.activeWorkspaceId}
          isLoading={workspaceState.loading}
          onWorkspaceSelect={workspaceState.selectWorkspace}
          onWorkspaceCreate={workspaceState.createWorkspace}
        />

        <main className="flex-1 px-6 py-8 lg:px-10">
          <PageHeader />

          <section className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <AuthPanel
              auth={auth}
              onEmailChange={(value) =>
                setAuth((prev) => ({ ...prev, email: value }))
              }
              onPasswordChange={(value) =>
                setAuth((prev) => ({ ...prev, password: value }))
              }
              onEmailSignIn={handleEmailSignIn}
              onEmailSignUp={handleEmailSignUp}
              onGoogleSignIn={handleGoogleSignIn}
            />
            <SessionCard
              identity={identity}
              isSignedIn={Boolean(auth.user)}
              isBusy={auth.busy}
              onSignOut={handleSignOut}
            />
          </section>

          <section className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <WorkspaceMembers
              members={workspaceState.members}
              isLoading={workspaceState.membersLoading}
            />
            <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
              <h3 className="text-lg font-semibold text-ink-900">Workspace</h3>
              <p className="mt-2 text-sm text-ink-700">
                {workspaceState.activeWorkspace
                  ? workspaceState.activeWorkspace.name
                  : "No workspace selected yet."}
              </p>
              {workspaceState.error && (
                <p className="mt-3 text-xs text-ink-600">
                  {workspaceState.error}
                </p>
              )}
            </div>
          </section>

          <StatsGrid stats={stats} />

          <section className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
            <WorkflowSnapshot columns={kanban} />
            <ActivityFeed items={activity} />
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
