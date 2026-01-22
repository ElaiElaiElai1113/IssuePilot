import type { AuthState } from "../hooks/useAuth";
import type { WorkspaceMember, Project, Issue } from "../types/workspace";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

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
  const hasProject = projects.length > 0;
  const hasIssue = issues.length > 0;
  const hasAssignedIssue = issues.some((issue) => issue.assignee_id);
  const completedSteps = [hasProject, hasIssue, hasAssignedIssue].filter(Boolean)
    .length;
  const [isChecklistHidden, setIsChecklistHidden] = useState(false);
  const [hasCompletedBefore, setHasCompletedBefore] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [isChecklistLoaded, setIsChecklistLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      setIsChecklistHidden(
        window.localStorage.getItem("issuepilot_onboarding_hidden") === "true"
      );
      setHasCompletedBefore(
        window.localStorage.getItem("issuepilot_onboarding_complete") === "true"
      );
    } catch {
      setIsChecklistHidden(false);
      setHasCompletedBefore(false);
    }
    setIsChecklistLoaded(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !isChecklistLoaded) return;
    if (completedSteps === 3 && !hasCompletedBefore) {
      try {
        window.localStorage.setItem("issuepilot_onboarding_complete", "true");
      } catch {
        // Ignore persistence errors.
      }
      setHasCompletedBefore(true);
      setJustCompleted(true);
      const timeout = window.setTimeout(() => setJustCompleted(false), 1800);
      return () => window.clearTimeout(timeout);
    }
  }, [completedSteps, hasCompletedBefore, isChecklistLoaded]);

  const showChecklist = completedSteps < 3 || !isChecklistHidden;

  return (
    <>
      <PageHeader
        eyebrow="Workspace overview"
        title="Issue triage for Apollo Mobile"
      />
      {workspacesError && (
        <p className="mt-4 text-xs text-ink-600">{workspacesError}</p>
      )}

      {showChecklist && (
        <section className="mt-6">
          <div
            className={`rounded-3xl border border-fog-200 bg-white/80 p-6 ${
              justCompleted ? "animate-pulse ring-2 ring-accent-500/30" : ""
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-ink-900">
                  Getting started
                </h3>
                <p className="mt-1 text-sm text-ink-700">
                  Set up the essentials so your team can triage issues quickly.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-[0.3em] text-ink-600">
                  {completedSteps}/3
                </span>
                {completedSteps === 3 && (
                  <button
                    className="rounded-full border border-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink-900"
                    onClick={() => {
                      setIsChecklistHidden(true);
                      try {
                        window.localStorage.setItem(
                          "issuepilot_onboarding_hidden",
                          "true"
                        );
                      } catch {
                        // Ignore persistence errors.
                      }
                    }}
                  >
                    Hide
                  </button>
                )}
              </div>
            </div>
            <div className="mt-4 space-y-3 text-sm text-ink-700">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fog-200 bg-white px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-ink-900">
                    Create your first project
                  </p>
                  <p className="text-xs text-ink-600">
                    Organize work by streams.
                  </p>
                </div>
                {hasProject ? (
                  <span className="rounded-full bg-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
                    Done
                  </span>
                ) : (
                  <Link
                    to="/projects"
                    className="rounded-full border border-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink-900"
                  >
                    Create project
                  </Link>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fog-200 bg-white px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-ink-900">
                    Log your first issue
                  </p>
                  <p className="text-xs text-ink-600">Capture bugs and tasks.</p>
                </div>
                {hasIssue ? (
                  <span className="rounded-full bg-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
                    Done
                  </span>
                ) : (
                  <Link
                    to="/issues"
                    className="rounded-full border border-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink-900"
                  >
                    Create issue
                  </Link>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fog-200 bg-white px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-ink-900">
                    Assign an owner
                  </p>
                  <p className="text-xs text-ink-600">
                    Keep accountability clear.
                  </p>
                </div>
                {hasAssignedIssue ? (
                  <span className="rounded-full bg-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
                    Done
                  </span>
                ) : (
                  <Link
                    to="/issues"
                    className="rounded-full border border-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink-900"
                  >
                    Open issues
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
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
