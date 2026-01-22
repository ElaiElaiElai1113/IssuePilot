import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import type { AuthState } from "../hooks/useAuth";
import type {
  Issue,
  IssueFilterPreset,
  Project,
  WorkspaceMember,
} from "../types/workspace";

import { useIssueAttachments } from "../hooks/useIssueAttachments";
import { useIssueDetail } from "../hooks/useIssueDetail";

import { IssueAttachments } from "../features/attachments/IssueAttachments";
import { CreateIssueForm } from "../features/issues/CreateIssueForm";
import { IssueActivityList } from "../features/issues/IssueActivityList";
import { IssueAssigneeControl } from "../features/issues/IssueAssigneeControl";
import { IssueComments } from "../features/issues/IssueComments";
import { IssuesFilters } from "../features/issues/IssuesFilters";
import { IssueStatusControl } from "../features/issues/IssueStatusControl";
import { IssuesTable } from "../features/issues/IssuesTable";
import { IssuesKanban } from "../features/issues/IssuesKanban";
import { PageHeader } from "../layouts/PageHeader";

type IssuesPageProps = {
  auth: AuthState;
  projects: Project[];
  issues: Issue[];
  allIssuesCount: number;
  issuesLoading: boolean;
  issuesError: string | null;
  presets: IssueFilterPreset[];
  presetsLoading: boolean;
  presetsError: string | null;
  members: WorkspaceMember[];
  hasWorkspace: boolean;
  filters: {
    search: string;
    status: string;
    type: string;
    priority: string;
  };
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "all" | Issue["status"]) => void;
  onTypeChange: (value: "all" | Issue["type"]) => void;
  onPriorityChange: (value: "all" | Issue["priority"]) => void;
  onCreateIssue: (input: {
    projectId: string;
    title: string;
    description?: string;
    type: Issue["type"];
    priority: Issue["priority"];
    severity?: Issue["severity"];
    tags: string[];
  }) => Promise<{ error: string | null }>;
  onUpdateIssueStatus: (issueId: string, status: Issue["status"]) => void;
  onUpdateIssueAssignee: (issueId: string, assigneeId: string | null) => void;
  onUpdateIssueStatusRemote: (issue: Issue, status: Issue["status"]) => Promise<{
    error: string | null;
  }>;
  onCreatePreset: (name: string) => Promise<{ error: string | null }>;
  onDeletePreset: (presetId: string) => Promise<{ error: string | null }>;
};

export const IssuesPage = ({
  auth,
  projects,
  issues,
  allIssuesCount,
  issuesLoading,
  issuesError,
  presets,
  presetsLoading,
  presetsError,
  members,
  hasWorkspace,
  filters,
  onSearchChange,
  onStatusChange,
  onTypeChange,
  onPriorityChange,
  onCreateIssue,
  onUpdateIssueStatus,
  onUpdateIssueAssignee,
  onUpdateIssueStatusRemote,
  onCreatePreset,
  onDeletePreset,
}: IssuesPageProps) => {
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [showCreateIssue, setShowCreateIssue] = useState(false);
  const [view, setView] = useState<"list" | "kanban">("list");
  const [presetName, setPresetName] = useState("");
  const activeProjects = useMemo(
    () => projects.filter((project) => !project.is_archived),
    [projects]
  );

  const selectedIssue = useMemo(
    () => issues.find((issue) => issue.id === selectedIssueId) ?? null,
    [issues, selectedIssueId]
  );
  const issueDetail = useIssueDetail(selectedIssue, auth.user);
  const attachments = useIssueAttachments(selectedIssue?.id ?? null, auth.user);

  useEffect(() => {
    if (!selectedIssueId && issues.length > 0) {
      setSelectedIssueId(issues[0].id);
    }
  }, [issues, selectedIssueId]);

  const resetFilters = () => {
    onSearchChange("");
    onStatusChange("all");
    onTypeChange("all");
    onPriorityChange("all");
  };

  const applySavedFilter = (next: {
    search?: string;
    status?: Issue["status"] | "all";
    type?: Issue["type"] | "all";
    priority?: Issue["priority"] | "all";
  }) => {
    onSearchChange(next.search ?? "");
    onStatusChange(next.status ?? "all");
    onTypeChange(next.type ?? "all");
    onPriorityChange(next.priority ?? "all");
  };

  const savedFilters = [
    {
      id: "all",
      label: "All",
      isActive:
        !filters.search &&
        filters.status === "all" &&
        filters.type === "all" &&
        filters.priority === "all",
      onClick: resetFilters,
    },
    {
      id: "backlog",
      label: "Backlog",
      isActive:
        !filters.search &&
        filters.status === "backlog" &&
        filters.type === "all" &&
        filters.priority === "all",
      onClick: () => applySavedFilter({ status: "backlog" }),
    },
    {
      id: "in-progress",
      label: "In progress",
      isActive:
        !filters.search &&
        filters.status === "in_progress" &&
        filters.type === "all" &&
        filters.priority === "all",
      onClick: () => applySavedFilter({ status: "in_progress" }),
    },
    {
      id: "blocked",
      label: "Blocked",
      isActive:
        !filters.search &&
        filters.status === "blocked" &&
        filters.type === "all" &&
        filters.priority === "all",
      onClick: () => applySavedFilter({ status: "blocked" }),
    },
    {
      id: "high-priority",
      label: "High priority",
      isActive:
        !filters.search &&
        filters.status === "all" &&
        filters.type === "all" &&
        filters.priority === "high",
      onClick: () => applySavedFilter({ priority: "high" }),
    },
  ];

  const hasActiveProjects = activeProjects.length > 0;
  const hasAnyIssues = allIssuesCount > 0;
  const hasFilteredIssues = issues.length > 0;
  const hasFiltersApplied =
    Boolean(filters.search) ||
    filters.status !== "all" ||
    filters.type !== "all" ||
    filters.priority !== "all";
  const canSavePreset = Boolean(auth.user) && presetName.trim().length > 0;

  const applyPreset = (preset: IssueFilterPreset) => {
    applySavedFilter({
      search: preset.search ?? "",
      status: preset.status ?? "all",
      type: preset.type ?? "all",
      priority: preset.priority ?? "all",
    });
  };

  const renderIssuesView = () => {
    if (issuesLoading) {
      if (view === "kanban") {
        return (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={`kanban-skeleton-${index}`}
                className="h-64 animate-pulse rounded-3xl border border-fog-200 bg-white/80"
              />
            ))}
          </div>
        );
      }

      return (
        <IssuesTable
          issues={issues}
          isLoading={issuesLoading}
          selectedIssueId={selectedIssueId}
          onSelect={(issue) => setSelectedIssueId(issue.id)}
        />
      );
    }

    if (!hasAnyIssues) {
      return (
        <div className="rounded-3xl border border-fog-200 bg-white/80 p-8">
          <h3 className="text-lg font-semibold text-ink-900">
            Start tracking your first issue
          </h3>
          <p className="mt-2 text-sm text-ink-700">
            Capture bugs and feature requests so your team can triage and
            prioritize work.
          </p>
          <div className="mt-4">
            {hasActiveProjects ? (
              <button
                className="rounded-full bg-ink-900 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white"
                onClick={() => setShowCreateIssue(true)}
              >
                Create your first issue
              </button>
            ) : (
              <Link
                to="/projects"
                className="inline-flex rounded-full border border-ink-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ink-900"
              >
                Create a project first
              </Link>
            )}
          </div>
        </div>
      );
    }

    if (!hasFilteredIssues) {
      return (
        <div className="rounded-3xl border border-fog-200 bg-white/80 p-8">
          <h3 className="text-lg font-semibold text-ink-900">
            No issues match these filters
          </h3>
          <p className="mt-2 text-sm text-ink-700">
            Try clearing filters or adjusting the search terms.
          </p>
          <div className="mt-4">
            <button
              className="rounded-full border border-ink-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ink-900"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          </div>
        </div>
      );
    }

    return view === "list" ? (
      <IssuesTable
        issues={issues}
        isLoading={issuesLoading}
        selectedIssueId={selectedIssueId}
        onSelect={(issue) => setSelectedIssueId(issue.id)}
      />
    ) : (
      <IssuesKanban
        issues={issues}
        onSelect={(issue) => setSelectedIssueId(issue.id)}
        onStatusChange={async (issue, status) => {
          const result = await onUpdateIssueStatusRemote(issue, status);
          if (!result.error) {
            setSelectedIssueId(issue.id);
          }
        }}
      />
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Issues"
        title="Track and triage QA"
        actions={
          <>
            <div className="flex items-center gap-2 rounded-full border border-fog-300 bg-white px-2 py-1 text-xs">
              <button
                className={`rounded-full px-3 py-1 ${
                  view === "list" ? "bg-ink-900 text-white" : "text-ink-700"
                }`}
                onClick={() => setView("list")}
              >
                List
              </button>
              <button
                className={`rounded-full px-3 py-1 ${
                  view === "kanban" ? "bg-ink-900 text-white" : "text-ink-700"
                }`}
                onClick={() => setView("kanban")}
              >
                Kanban
              </button>
            </div>
            <button
              className="rounded-full bg-ink-900 px-5 py-2 text-sm font-semibold text-white"
              onClick={() => setShowCreateIssue((prev) => !prev)}
              disabled={!hasWorkspace}
            >
              New issue
            </button>
          </>
        }
      />
      {!hasWorkspace && (
        <div className="mt-4 rounded-2xl border border-fog-200 bg-fog-100 px-4 py-3 text-xs text-ink-700">
          Select or create a workspace before creating issues.
        </div>
      )}

      {showCreateIssue && (
        <section className="mt-6">
          {hasActiveProjects ? (
            <CreateIssueForm
              projects={activeProjects}
              isSubmitting={issuesLoading}
              canCreate={Boolean(auth.user)}
              onCreate={async (input) => {
                const result = await onCreateIssue(input);
                if (!result.error) {
                  setShowCreateIssue(false);
                }
              }}
              onClose={() => setShowCreateIssue(false)}
            />
          ) : (
            <div className="rounded-3xl border border-fog-200 bg-white/90 p-6">
              <h3 className="text-lg font-semibold text-ink-900">
                Create a project first
              </h3>
              <p className="mt-2 text-sm text-ink-700">
                Issues need a project home. Create one to start tracking work.
              </p>
              <div className="mt-4">
                <Link
                  to="/projects"
                  className="inline-flex rounded-full border border-ink-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ink-900"
                >
                  Go to projects
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      <section className="mt-10 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.3em] text-ink-600">
          <span className="pr-2">Quick filters</span>
          {savedFilters.map((filter) => (
            <button
              key={filter.id}
              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${
                filter.isActive
                  ? "bg-ink-900 text-white"
                  : "border border-fog-300 bg-white text-ink-700"
              }`}
              onClick={filter.onClick}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-[0.3em] text-ink-600">
            Saved filters
          </span>
          {presetsLoading && (
            <span className="text-xs text-ink-600">Loading...</span>
          )}
          {!presetsLoading && presets.length === 0 && (
            <span className="text-xs text-ink-600">
              {auth.user ? "Save a filter for quick access." : "Sign in to save."}
            </span>
          )}
          {presets.map((preset) => (
            <div
              key={preset.id}
              className="flex items-center gap-1 rounded-full border border-fog-300 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink-700"
            >
              <button onClick={() => applyPreset(preset)}>{preset.name}</button>
              <button
                className="text-ink-500"
                onClick={async () => {
                  await onDeletePreset(preset.id);
                }}
                aria-label={`Delete ${preset.name}`}
              >
                x
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={presetName}
            onChange={(event) => setPresetName(event.target.value)}
            placeholder="Save current filter"
            className="w-full rounded-full border border-fog-300 bg-white px-4 py-2 text-xs text-ink-900 md:w-56"
          />
          <button
            className="rounded-full border border-ink-900 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-ink-900 disabled:opacity-60"
            disabled={!canSavePreset || presetsLoading}
            onClick={async () => {
              if (!presetName.trim()) return;
              const result = await onCreatePreset(presetName.trim());
              if (!result.error) {
                setPresetName("");
              }
            }}
          >
            Save filter
          </button>
        </div>
        <IssuesFilters
          search={filters.search}
          status={filters.status as Issue["status"] | "all"}
          type={filters.type as Issue["type"] | "all"}
          priority={filters.priority as Issue["priority"] | "all"}
          onSearchChange={onSearchChange}
          onStatusChange={onStatusChange}
          onTypeChange={onTypeChange}
          onPriorityChange={onPriorityChange}
        />
        {hasFiltersApplied && (
          <button
            className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-600"
            onClick={resetFilters}
          >
            Clear filters
          </button>
        )}
        {issuesError && <p className="text-xs text-ink-600">{issuesError}</p>}
        {presetsError && <p className="text-xs text-ink-600">{presetsError}</p>}
        {renderIssuesView()}
      </section>

      {selectedIssue && (
        <section className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
                    Issue detail
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold text-ink-900">
                    {selectedIssue.title}
                  </h3>
                  {selectedIssue.description && (
                    <p className="mt-3 text-sm text-ink-700">
                      {selectedIssue.description}
                    </p>
                  )}
                </div>
                <IssueStatusControl
                  status={selectedIssue.status}
                  disabled={!issueDetail.canMutate}
                  onChange={async (nextStatus) => {
                    const result = await issueDetail.updateStatus(nextStatus);
                    if (!result.error) {
                      onUpdateIssueStatus(selectedIssue.id, nextStatus);
                    }
                  }}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-ink-600">
                <span className="rounded-full border border-fog-300 px-3 py-1">
                  {selectedIssue.type}
                </span>
                <span className="rounded-full border border-fog-300 px-3 py-1">
                  {selectedIssue.priority}
                </span>
                {selectedIssue.severity && (
                  <span className="rounded-full border border-fog-300 px-3 py-1">
                    {selectedIssue.severity}
                  </span>
                )}
              </div>
              <div className="mt-4">
                <IssueAssigneeControl
                  assigneeId={selectedIssue.assignee_id}
                  members={members}
                  disabled={!issueDetail.canMutate}
                  onChange={async (nextAssigneeId) => {
                    const result = await issueDetail.updateAssignee(nextAssigneeId);
                    if (!result.error) {
                      onUpdateIssueAssignee(selectedIssue.id, nextAssigneeId);
                    }
                  }}
                />
              </div>
            </div>
            <IssueComments
              comments={issueDetail.comments}
              isLoading={issueDetail.loading}
              canComment={issueDetail.canMutate}
              onAddComment={issueDetail.addComment}
            />
          </div>
          <div className="space-y-6">
            <IssueAttachments
              items={attachments.attachments}
              isLoading={attachments.loading}
              canUpload={Boolean(auth.user)}
              onUpload={attachments.uploadAttachment}
              onDelete={attachments.deleteAttachment}
            />
            <IssueActivityList
              activity={issueDetail.activity}
              isLoading={issueDetail.loading}
            />
          </div>
        </section>
      )}
    </>
  );
};
