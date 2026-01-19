import type { Workspace } from "../../types/workspace";

type WorkspaceSwitcherProps = {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  isLoading: boolean;
  onSelect: (workspaceId: string) => void;
  onCreate: (name: string) => void;
};

export const WorkspaceSwitcher = ({
  workspaces,
  activeWorkspaceId,
  isLoading,
  onSelect,
  onCreate,
}: WorkspaceSwitcherProps) => {
  return (
    <div className="mt-auto rounded-2xl border border-fog-200 bg-white p-4 text-sm text-ink-700">
      <p className="font-semibold text-ink-900">Workspace</p>
      <div className="mt-3 space-y-3">
        <select
          className="w-full rounded-full border border-fog-300 bg-white px-3 py-2 text-xs text-ink-900"
          value={activeWorkspaceId ?? ""}
          onChange={(event) => onSelect(event.target.value)}
          disabled={isLoading || workspaces.length === 0}
        >
          {workspaces.length === 0 && (
            <option value="">No workspaces</option>
          )}
          {workspaces.map((workspace) => (
            <option key={workspace.id} value={workspace.id}>
              {workspace.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="New workspace name"
          className="w-full rounded-full border border-fog-300 bg-white px-3 py-2 text-xs text-ink-900"
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            const value = event.currentTarget.value.trim();
            if (!value) return;
            onCreate(value);
            event.currentTarget.value = "";
          }}
        />
        <p className="text-[11px] text-ink-600">
          Press Enter to create a workspace.
        </p>
      </div>
    </div>
  );
};
