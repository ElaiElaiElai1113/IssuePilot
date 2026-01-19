import { useEffect, useMemo, useState } from "react";

import type { IssuePriority, IssueType, Project } from "../../types/workspace";

type CreateIssueFormProps = {
  projects: Project[];
  isSubmitting: boolean;
  canCreate: boolean;
  onCreate: (input: {
    projectId: string;
    title: string;
    description?: string;
    type: IssueType;
    priority: IssuePriority;
    severity?: "minor" | "major" | "critical";
    tags: string[];
  }) => void;
  onClose: () => void;
};

const typeOptions: IssueType[] = ["bug", "feature", "task", "improvement"];
const priorityOptions: IssuePriority[] = ["low", "medium", "high", "urgent"];
const severityOptions = ["minor", "major", "critical"] as const;

export const CreateIssueForm = ({
  projects,
  isSubmitting,
  canCreate,
  onCreate,
  onClose,
}: CreateIssueFormProps) => {
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<IssueType>("bug");
  const [priority, setPriority] = useState<IssuePriority>("medium");
  const [severity, setSeverity] = useState<"minor" | "major" | "critical">("minor");
  const [tags, setTags] = useState("");

  useEffect(() => {
    if (!projectId && projects.length > 0) {
      setProjectId(projects[0].id);
    }
  }, [projectId, projects]);

  const requiresSeverity = type === "bug";
  const canSubmit = useMemo(() => {
    if (!canCreate) return false;
    if (!projectId || !title.trim()) return false;
    if (requiresSeverity && !severity) return false;
    return true;
  }, [canCreate, projectId, title, requiresSeverity, severity]);

  return (
    <div className="rounded-3xl border border-fog-200 bg-white/90 p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-ink-900">Create issue</h3>
        <button
          className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-600"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-xs uppercase tracking-[0.3em] text-ink-600">
          Project
          <select
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-ink-600">
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
            placeholder="Issue title"
          />
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-ink-600">
          Type
          <select
            value={type}
            onChange={(event) => setType(event.target.value as IssueType)}
            className="mt-2 w-full rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
          >
            {typeOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-ink-600">
          Priority
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value as IssuePriority)}
            className="mt-2 w-full rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
          >
            {priorityOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        {requiresSeverity && (
          <label className="text-xs uppercase tracking-[0.3em] text-ink-600">
            Severity
            <select
              value={severity}
              onChange={(event) =>
                setSeverity(event.target.value as (typeof severityOptions)[number])
              }
              className="mt-2 w-full rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
            >
              {severityOptions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="text-xs uppercase tracking-[0.3em] text-ink-600 md:col-span-2">
          Tags (comma separated)
          <input
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
            placeholder="qa, mobile, regression"
          />
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-ink-600 md:col-span-2">
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-2 h-24 w-full resize-none rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
            placeholder="Provide details"
          />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          className="rounded-full bg-ink-900 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-60"
          disabled={!canSubmit || isSubmitting}
          onClick={() => {
            if (!canSubmit) return;
            onCreate({
              projectId,
              title: title.trim(),
              description: description.trim() || undefined,
              type,
              priority,
              severity: requiresSeverity ? severity : undefined,
              tags: tags
                .split(",")
                .map((value) => value.trim())
                .filter(Boolean),
            });
            setTitle("");
            setDescription("");
            setTags("");
          }}
        >
          Create issue
        </button>
      </div>
      {!canCreate && (
        <p className="mt-3 text-xs text-ink-600">
          Select a workspace and project to create issues.
        </p>
      )}
    </div>
  );
};
