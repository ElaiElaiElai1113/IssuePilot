import type { ReactNode } from "react";

import type { Workspace } from "../types/workspace";

import { Sidebar } from "./Sidebar";

type AppShellProps = {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  isLoading: boolean;
  error: string | null;
  canCreate: boolean;
  issueCount: number;
  onWorkspaceSelect: (workspaceId: string) => void;
  onWorkspaceCreate: (name: string) => void;
  onWorkspaceDelete: (workspaceId: string) => void;
  children: ReactNode;
};

export const AppShell = ({
  workspaces,
  activeWorkspaceId,
  isLoading,
  error,
  canCreate,
  issueCount,
  onWorkspaceSelect,
  onWorkspaceCreate,
  onWorkspaceDelete,
  children,
}: AppShellProps) => (
  <div className="relative min-h-screen bg-gradient-to-br from-fog-100 via-white to-fog-200 text-ink-900">
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-accent-500/15 blur-3xl" />
      <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-ink-700/10 blur-3xl" />
    </div>

    <div className="relative mx-auto flex min-h-screen max-w-[1400px]">
      <Sidebar
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        isLoading={isLoading}
        error={error}
        canCreate={canCreate}
        issueCount={issueCount}
        onWorkspaceSelect={onWorkspaceSelect}
        onWorkspaceCreate={onWorkspaceCreate}
        onWorkspaceDelete={onWorkspaceDelete}
      />
      <main className="flex-1 px-6 py-8 lg:px-10">{children}</main>
    </div>
  </div>
);
