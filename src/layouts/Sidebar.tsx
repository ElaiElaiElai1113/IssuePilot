import type { Workspace } from "../types/workspace";

import { WorkspaceSwitcher } from "../features/workspaces/WorkspaceSwitcher";

const navItems = ["Dashboard", "Issues", "Projects", "Team", "Reports"];

type SidebarProps = {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  isLoading: boolean;
  onWorkspaceSelect: (workspaceId: string) => void;
  onWorkspaceCreate: (name: string) => void;
};

export const Sidebar = ({
  workspaces,
  activeWorkspaceId,
  isLoading,
  onWorkspaceSelect,
  onWorkspaceCreate,
}: SidebarProps) => (
  <aside className="hidden w-64 flex-col gap-8 border-r border-fog-300 bg-white/70 px-6 py-8 backdrop-blur lg:flex">
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-ink-600">IssuePilot</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink-900">QA Command</h1>
    </div>

    <nav className="space-y-3 text-sm text-ink-700">
      {navItems.map((item) => (
        <button
          key={item}
          className={`flex w-full items-center justify-between rounded-full px-4 py-2 transition ${
            item === "Dashboard" ? "bg-ink-900 text-white" : "hover:bg-fog-200"
          }`}
        >
          <span>{item}</span>
          {item === "Issues" && (
            <span className="rounded-full bg-fog-200 px-2 py-0.5 text-xs text-ink-700">
              42
            </span>
          )}
        </button>
      ))}
    </nav>

    <WorkspaceSwitcher
      workspaces={workspaces}
      activeWorkspaceId={activeWorkspaceId}
      isLoading={isLoading}
      onSelect={onWorkspaceSelect}
      onCreate={onWorkspaceCreate}
    />
  </aside>
);
