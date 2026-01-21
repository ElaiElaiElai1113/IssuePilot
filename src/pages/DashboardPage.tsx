import type { AuthState } from "../hooks/useAuth";
import type { WorkspaceMember, Project, Issue } from "../types/workspace";

import { AuthPanel } from "../features/auth/AuthPanel";
import { SessionCard } from "../features/auth/SessionCard";
import { ActivityFeed } from "../features/dashboard/ActivityFeed";
import { AnalyticsPanel } from "../features/dashboard/AnalyticsPanel";
import { StatsGrid } from "../features/dashboard/StatsGrid";
import { WorkflowSnapshot } from "../features/dashboard/WorkflowSnapshot";
import { buildDashboardMetrics } from "../features/dashboard/metrics";
import { WorkspaceMembers } from "../features/workspaces/WorkspaceMembers";
import { ProjectsPanel } from "../features/projects/ProjectsPanel";
import { PageHeader } from "../layouts/PageHeader";

type DashboardPageProps = {
  auth: AuthState;
  identity: string | null;
  members: WorkspaceMember[];
  membersLoading: boolean;
  workspacesError: string | null;
  projects: Project[];
  projectsLoading: boolean;
  projectsError: string | null;
  issues: Issue[];
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onEmailSignIn: () => void;
  onEmailSignUp: () => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onCreateProject: (name: string, description?: string) => void;
  onToggleProjectArchive: (projectId: string, isArchived: boolean) => void;
};

export const DashboardPage = ({
  auth,
  identity,
  members,
  membersLoading,
  workspacesError,
  projects,
  projectsLoading,
  projectsError,
  issues,
  onEmailChange,
  onPasswordChange,
  onEmailSignIn,
  onEmailSignUp,
  onGoogleSignIn,
  onSignOut,
  onCreateProject,
  onToggleProjectArchive,
}: DashboardPageProps) => {
  const { stats, kanban, activity } = buildDashboardMetrics(issues);

  return (
    <>
      <PageHeader
        eyebrow="Workspace overview"
        title="Issue triage for Apollo Mobile"
      />
      {workspacesError && (
        <p className="mt-4 text-xs text-ink-600">{workspacesError}</p>
      )}

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {!auth.user && (
          <AuthPanel
            auth={auth}
            onEmailChange={onEmailChange}
            onPasswordChange={onPasswordChange}
            onEmailSignIn={onEmailSignIn}
            onEmailSignUp={onEmailSignUp}
            onGoogleSignIn={onGoogleSignIn}
          />
        )}
        <SessionCard
          identity={identity}
          isSignedIn={Boolean(auth.user)}
          isBusy={auth.busy}
          onSignOut={onSignOut}
        />
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <WorkspaceMembers members={members} isLoading={membersLoading} />
        <ProjectsPanel
          projects={projects}
          isLoading={projectsLoading}
          error={projectsError}
          onCreate={onCreateProject}
          onToggleArchive={onToggleProjectArchive}
        />
      </section>

      <StatsGrid stats={stats} />

      <AnalyticsPanel issues={issues} />

      <section className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <WorkflowSnapshot columns={kanban} />
        <ActivityFeed items={activity} />
      </section>
    </>
  );
};
