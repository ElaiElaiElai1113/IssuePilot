import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { useIssues } from "../hooks/useIssues";
import { useProjects } from "../hooks/useProjects";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { AppShell } from "../layouts/AppShell";
import { DashboardPage } from "../pages/DashboardPage";
import { IssuesPage } from "../pages/IssuesPage";
import { ProjectsPage } from "../pages/ProjectsPage";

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
  const issuesState = useIssues(workspaceState.activeWorkspaceId, auth.user);

  return (
    <BrowserRouter>
      <AppShell
        workspaces={workspaceState.workspaces}
        activeWorkspaceId={workspaceState.activeWorkspaceId}
        isLoading={workspaceState.loading}
        error={workspaceState.error}
        canCreate={Boolean(auth.user)}
        issueCount={issuesState.issues.length}
        onWorkspaceSelect={workspaceState.selectWorkspace}
        onWorkspaceCreate={workspaceState.createWorkspace}
        onWorkspaceDelete={workspaceState.deleteWorkspace}
      >
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                auth={auth}
                identity={identity}
                members={workspaceState.members}
                membersLoading={workspaceState.membersLoading}
                workspacesError={workspaceState.error}
                projects={projectsState.projects}
                projectsLoading={projectsState.loading}
                projectsError={projectsState.error}
                issues={issuesState.issues}
                onEmailChange={(value) =>
                  setAuth((prev) => ({ ...prev, email: value }))
                }
                onPasswordChange={(value) =>
                  setAuth((prev) => ({ ...prev, password: value }))
                }
                onEmailSignIn={handleEmailSignIn}
                onEmailSignUp={handleEmailSignUp}
                onGoogleSignIn={handleGoogleSignIn}
                onSignOut={handleSignOut}
                onCreateProject={projectsState.createProject}
                onToggleProjectArchive={projectsState.toggleArchive}
              />
            }
          />
          <Route
            path="/issues"
            element={
              <IssuesPage
                auth={auth}
                projects={projectsState.projects}
                issues={issuesState.filteredIssues}
                allIssuesCount={issuesState.issues.length}
                issuesLoading={issuesState.loading}
                issuesError={issuesState.error}
                presets={issuesState.presets}
                presetsLoading={issuesState.presetsLoading}
                presetsError={issuesState.presetsError}
                members={workspaceState.members}
                hasWorkspace={Boolean(workspaceState.activeWorkspaceId)}
                filters={issuesState.filters}
                onSearchChange={issuesState.setSearch}
                onStatusChange={issuesState.setStatus}
                onTypeChange={issuesState.setType}
                onPriorityChange={issuesState.setPriority}
                onCreateIssue={issuesState.createIssue}
                onUpdateIssueStatus={issuesState.updateIssueStatus}
                onUpdateIssueAssignee={issuesState.updateIssueAssignee}
                onUpdateIssueStatusRemote={issuesState.updateIssueStatusRemote}
                onCreatePreset={issuesState.createPreset}
                onDeletePreset={issuesState.deletePreset}
              />
            }
          />
          <Route
            path="/projects"
            element={
              <ProjectsPage
                projects={projectsState.projects}
                isLoading={projectsState.loading}
                error={projectsState.error}
                membersCount={workspaceState.members.length}
                membersLoading={workspaceState.membersLoading}
                hasWorkspace={Boolean(workspaceState.activeWorkspaceId)}
                onCreate={projectsState.createProject}
                onToggleArchive={projectsState.toggleArchive}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
