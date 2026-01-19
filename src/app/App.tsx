import { useAuth } from "../hooks/useAuth";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { useProjects } from "../hooks/useProjects";
import { useIssues } from "../hooks/useIssues";
import { AuthPanel } from "../features/auth/AuthPanel";
import { SessionCard } from "../features/auth/SessionCard";
import { ActivityFeed } from "../features/dashboard/ActivityFeed";
import { StatsGrid } from "../features/dashboard/StatsGrid";
import { WorkflowSnapshot } from "../features/dashboard/WorkflowSnapshot";
import { activity, kanban, stats } from "../features/dashboard/data";
import { IssuesFilters } from "../features/issues/IssuesFilters";
import { IssuesTable } from "../features/issues/IssuesTable";
import { ProjectsPanel } from "../features/projects/ProjectsPanel";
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
  const projectsState = useProjects(workspaceState.activeWorkspaceId);
  const issuesState = useIssues(workspaceState.activeWorkspaceId);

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
          {workspaceState.error && (
            <p className="mt-4 text-xs text-ink-600">{workspaceState.error}</p>
          )}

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
            <ProjectsPanel
              projects={projectsState.projects}
              isLoading={projectsState.loading}
              error={projectsState.error}
              onCreate={projectsState.createProject}
              onToggleArchive={projectsState.toggleArchive}
            />
          </section>

          <StatsGrid stats={stats} />

          <section className="mt-10 space-y-4">
            <IssuesFilters
              search={issuesState.filters.search}
              status={issuesState.filters.status}
              type={issuesState.filters.type}
              priority={issuesState.filters.priority}
              onSearchChange={issuesState.setSearch}
              onStatusChange={issuesState.setStatus}
              onTypeChange={issuesState.setType}
              onPriorityChange={issuesState.setPriority}
            />
            {issuesState.error && (
              <p className="text-xs text-ink-600">{issuesState.error}</p>
            )}
            <IssuesTable
              issues={issuesState.filteredIssues}
              isLoading={issuesState.loading}
            />
          </section>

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
