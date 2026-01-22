import type { Issue } from "../../types/workspace";

type IssuesTableProps = {
  issues: Issue[];
  isLoading: boolean;
  selectedIssueId: string | null;
  onSelect: (issue: Issue) => void;
};

const formatStatus = (value: string) => {
  if (value === "todo") return "To Do";
  if (value === "in_progress") return "In Progress";
  if (value === "in_review") return "In Review";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
};

export const IssuesTable = ({
  issues,
  isLoading,
  selectedIssueId,
  onSelect,
}: IssuesTableProps) => (
  <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold text-ink-900">Issues</h3>
      <span className="text-xs uppercase tracking-[0.3em] text-ink-600">
        {issues.length}
      </span>
    </div>
    {isLoading ? (
      <div className="mt-4 space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={`issue-skeleton-${index}`}
            className="h-14 animate-pulse rounded-2xl border border-fog-200 bg-fog-100"
          />
        ))}
      </div>
    ) : (
      <div className="mt-4 space-y-3 text-sm text-ink-700">
        {issues.length === 0 && (
          <p className="text-xs text-ink-600">No issues found.</p>
        )}
        {issues.map((issue) => (
          <div
            key={issue.id}
            className={`grid cursor-pointer gap-3 rounded-2xl border px-4 py-3 md:grid-cols-[1.6fr_0.7fr_0.7fr_0.7fr] ${
              issue.id === selectedIssueId
                ? "border-ink-900 bg-fog-100"
                : "border-fog-200 bg-white"
            }`}
            onClick={() => onSelect(issue)}
          >
            <div>
              <p className="text-sm font-semibold text-ink-900">{issue.title}</p>
              <p className="text-xs text-ink-600">
                {issue.type} • {issue.priority}
              </p>
            </div>
            <div className="text-xs uppercase tracking-[0.3em] text-ink-600">
              {formatStatus(issue.status)}
            </div>
            <div className="text-xs text-ink-700">
              {issue.assignee_id ? "Assigned" : "Unassigned"}
            </div>
            <div className="text-xs text-ink-700">
              {new Date(issue.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
