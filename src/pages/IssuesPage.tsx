import { useEffect, useMemo, useState } from "react";

import type { AuthState } from "../hooks/useAuth";
import type { Issue, Project, WorkspaceMember } from "../types/workspace";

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
  issuesLoading: boolean;
  issuesError: string | null;
  members: WorkspaceMember[];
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
    environment?: string;
    stepsToReproduce?: string;
    expectedResult?: string;
    actualResult?: string;
    tags: string[];
  }) => Promise<{ error: string | null }>;
  onUpdateIssueStatus: (issueId: string, status: Issue["status"]) => void;
  onUpdateIssueAssignee: (issueId: string, assigneeId: string | null) => void;
  onUpdateIssueStatusRemote: (issue: Issue, status: Issue["status"]) => Promise<{
    error: string | null;
  }>;
};

export const IssuesPage = ({
  auth,
  projects,
  issues,
  issuesLoading,
  issuesError,
  members,
  filters,
  onSearchChange,
  onStatusChange,
  onTypeChange,
  onPriorityChange,
  onCreateIssue,
  onUpdateIssueStatus,
  onUpdateIssueAssignee,
  onUpdateIssueStatusRemote,
}: IssuesPageProps) => {
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [showCreateIssue, setShowCreateIssue] = useState(false);
  const [view, setView] = useState<"list" | "kanban">("list");
  const [evidenceError, setEvidenceError] = useState<string | null>(null);

  const selectedIssue = useMemo(
    () => issues.find((issue) => issue.id === selectedIssueId) ?? null,
    [issues, selectedIssueId]
  );
  const issueDetail = useIssueDetail(selectedIssue, auth.user);
  const attachments = useIssueAttachments(selectedIssue?.id ?? null, auth.user);
  const evidenceComplete = Boolean(
    selectedIssue?.environment &&
      selectedIssue?.steps_to_reproduce &&
      selectedIssue?.expected_result &&
      selectedIssue?.actual_result
  );

  useEffect(() => {
    if (!selectedIssueId && issues.length > 0) {
      setSelectedIssueId(issues[0].id);
    }
  }, [issues, selectedIssueId]);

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
            >
              New issue
            </button>
          </>
        }
      />

      {showCreateIssue && (
        <section className="mt-6">
          <CreateIssueForm
            projects={projects.filter((project) => !project.is_archived)}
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
        </section>
      )}

      <section className="mt-10 space-y-4">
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
        {(issuesError || evidenceError) && (
          <p className="text-xs text-ink-600">{issuesError ?? evidenceError}</p>
        )}
        {view === "list" ? (
          <IssuesTable
            issues={issues}
            isLoading={issuesLoading}
            selectedIssueId={selectedIssueId}
            onSelect={(issue) => {
              setSelectedIssueId(issue.id);
              setEvidenceError(null);
            }}
          />
        ) : (
          <IssuesKanban
            issues={issues}
            onSelect={(issue) => {
              setSelectedIssueId(issue.id);
              setEvidenceError(null);
            }}
            onStatusChange={async (issue, status) => {
              const hasEvidence = Boolean(
                issue.environment &&
                  issue.steps_to_reproduce &&
                  issue.expected_result &&
                  issue.actual_result
              );
              if (!hasEvidence) {
                setEvidenceError(
                  "QA evidence required before changing status."
                );
                return;
              }
              setEvidenceError(null);
              const result = await onUpdateIssueStatusRemote(issue, status);
              if (!result.error) {
                setSelectedIssueId(issue.id);
              }
            }}
          />
        )}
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
                  disabled={!issueDetail.canMutate || !evidenceComplete}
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
              {(!selectedIssue.environment ||
                !selectedIssue.steps_to_reproduce ||
                !selectedIssue.expected_result ||
                !selectedIssue.actual_result) && (
                <div className="mt-4 rounded-2xl border border-fog-300 bg-fog-100 px-4 py-3 text-xs text-ink-700">
                  <p className="font-semibold text-ink-900">
                    Missing QA evidence
                  </p>
                  <p className="mt-1">
                    Add environment, steps, expected, and actual results before
                    moving status.
                  </p>
                </div>
              )}
              <div className="mt-4 grid gap-3 text-sm text-ink-700">
                <div className="rounded-2xl border border-fog-200 bg-white px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
                    Environment
                  </p>
                  <p className="mt-1 text-sm">
                    {selectedIssue.environment ?? "Not provided"}
                  </p>
                </div>
                <div className="rounded-2xl border border-fog-200 bg-white px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
                    Steps to reproduce
                  </p>
                  <p className="mt-1 text-sm">
                    {selectedIssue.steps_to_reproduce ?? "Not provided"}
                  </p>
                </div>
                <div className="rounded-2xl border border-fog-200 bg-white px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
                    Expected result
                  </p>
                  <p className="mt-1 text-sm">
                    {selectedIssue.expected_result ?? "Not provided"}
                  </p>
                </div>
                <div className="rounded-2xl border border-fog-200 bg-white px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
                    Actual result
                  </p>
                  <p className="mt-1 text-sm">
                    {selectedIssue.actual_result ?? "Not provided"}
                  </p>
                </div>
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
