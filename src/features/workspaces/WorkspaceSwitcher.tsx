import { useState } from "react";

import type { Workspace } from "../../types/workspace";

import { ConfirmModal } from "../../components/ConfirmModal";

type WorkspaceSwitcherProps = {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  isLoading: boolean;
  error: string | null;
  canCreate: boolean;
  onSelect: (workspaceId: string) => void;
  onCreate: (name: string) => void;
  onDelete: (workspaceId: string) => void;
};

export const WorkspaceSwitcher = ({
  workspaces,
  activeWorkspaceId,
  isLoading,
  error,
  canCreate,
  onSelect,
  onCreate,
  onDelete,
}: WorkspaceSwitcherProps) => {
  const [name, setName] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const submit = () => {
    const value = name.trim();
    if (!value) return;
    onCreate(value);
    setName("");
  };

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
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="New workspace name"
            className="w-full rounded-full border border-fog-300 bg-white px-3 py-2 text-xs text-ink-900 disabled:opacity-60"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              submit();
            }}
            disabled={!canCreate}
          />
          <button
            className="rounded-full border border-ink-900 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-ink-900 disabled:opacity-60"
            onClick={submit}
            disabled={!canCreate || !name.trim()}
          >
            Create
          </button>
        </div>
        <button
          className="w-full rounded-full border border-ink-900 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-ink-900 disabled:opacity-60"
          onClick={() => {
            if (!activeWorkspaceId) return;
            setShowDeleteConfirm(true);
          }}
          disabled={!activeWorkspaceId || isLoading}
        >
          Delete workspace
        </button>
        {!canCreate && (
          <p className="text-[11px] text-ink-600">
            Sign in to create a workspace.
          </p>
        )}
        {error && <p className="text-[11px] text-ink-600">{error}</p>}
      </div>
      <ConfirmModal
        isOpen={showDeleteConfirm}
        title="Delete workspace"
        description="This will permanently remove the workspace and all related data. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={() => {
          if (!activeWorkspaceId) return;
          onDelete(activeWorkspaceId);
          setShowDeleteConfirm(false);
        }}
      />
    </div>
  );
};
