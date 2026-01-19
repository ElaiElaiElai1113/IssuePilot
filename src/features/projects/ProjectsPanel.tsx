import { useMemo, useState } from "react";

import type { Project } from "../../types/workspace";

type ProjectsPanelProps = {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  onCreate: (name: string, description?: string) => void;
  onToggleArchive: (projectId: string, isArchived: boolean) => void;
};

export const ProjectsPanel = ({
  projects,
  isLoading,
  error,
  onCreate,
  onToggleArchive,
}: ProjectsPanelProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const activeProjects = useMemo(
    () => projects.filter((project) => !project.is_archived),
    [projects]
  );
  const archivedProjects = useMemo(
    () => projects.filter((project) => project.is_archived),
    [projects]
  );

  return (
    <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-ink-900">Projects</h3>
        <span className="text-xs uppercase tracking-[0.3em] text-ink-600">
          {projects.length}
        </span>
      </div>
      <div className="mt-4 space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_1.3fr_auto]">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Project name"
            className="rounded-full border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
          />
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description (optional)"
            className="rounded-full border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
          />
          <button
            className="rounded-full bg-ink-900 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-60"
            onClick={() => {
              const trimmed = name.trim();
              if (!trimmed) return;
              onCreate(trimmed, description.trim() || undefined);
              setName("");
              setDescription("");
            }}
            disabled={isLoading || !name.trim()}
          >
            Create
          </button>
        </div>
        {error && <p className="text-xs text-ink-600">{error}</p>}
      </div>

      <div className="mt-6 space-y-4 text-sm text-ink-700">
        {isLoading && <p className="text-xs text-ink-600">Loading projects...</p>}
        {!isLoading && projects.length === 0 && (
          <p className="text-xs text-ink-600">No projects yet.</p>
        )}

        {activeProjects.map((project) => (
          <div
            key={project.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fog-200 bg-white px-4 py-3"
          >
            <div>
              <p className="text-sm font-semibold text-ink-900">{project.name}</p>
              {project.description && (
                <p className="text-xs text-ink-600">{project.description}</p>
              )}
            </div>
            <button
              className="rounded-full border border-ink-900 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-ink-900"
              onClick={() => onToggleArchive(project.id, true)}
            >
              Archive
            </button>
          </div>
        ))}

        {archivedProjects.length > 0 && (
          <div className="rounded-2xl border border-fog-200 bg-fog-100 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
              Archived
            </p>
            <div className="mt-3 space-y-3">
              {archivedProjects.map((project) => (
                <div
                  key={project.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-fog-200 bg-white px-4 py-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink-900">
                      {project.name}
                    </p>
                    {project.description && (
                      <p className="text-xs text-ink-600">
                        {project.description}
                      </p>
                    )}
                  </div>
                  <button
                    className="rounded-full border border-ink-900 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-ink-900"
                    onClick={() => onToggleArchive(project.id, false)}
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
