import type { Issue, IssueStatus } from "../../types/workspace";

type IssuesKanbanProps = {
  issues: Issue[];
  onSelect: (issue: Issue) => void;
  onStatusChange: (issue: Issue, status: IssueStatus) => void;
};

const statusColumns: Array<{ status: IssueStatus; label: string }> = [
  { status: "backlog", label: "Backlog" },
  { status: "todo", label: "To Do" },
  { status: "in_progress", label: "In Progress" },
  { status: "in_review", label: "In Review" },
  { status: "done", label: "Done" },
  { status: "blocked", label: "Blocked" },
  { status: "cancelled", label: "Cancelled" },
];

const statusOptions: IssueStatus[] = statusColumns.map((col) => col.status);

const formatStatusLabel = (value: IssueStatus) => {
  if (value === "todo") return "To Do";
  if (value === "in_progress") return "In Progress";
  if (value === "in_review") return "In Review";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
};

export const IssuesKanban = ({
  issues,
  onSelect,
  onStatusChange,
}: IssuesKanbanProps) => (
  <div className="grid gap-4 xl:grid-cols-4">
    {statusColumns.map((column) => {
      const items = issues.filter((issue) => issue.status === column.status);
      return (
        <div
          key={column.status}
          className="rounded-3xl border border-fog-200 bg-white/80 p-4"
        >
          <div className="flex items-center justify-between text-sm text-ink-700">
            <span className="font-semibold text-ink-900">{column.label}</span>
            <span className="rounded-full bg-fog-200 px-2 py-0.5 text-xs">
              {items.length}
            </span>
          </div>
          <div className="mt-3 space-y-3">
            {items.map((issue) => (
              <div
                key={issue.id}
                className="rounded-2xl border border-fog-200 bg-white px-3 py-3"
              >
                <button
                  className="text-left text-sm font-semibold text-ink-900"
                  onClick={() => onSelect(issue)}
                >
                  {issue.title}
                </button>
                <p className="mt-1 text-xs text-ink-600">
                  {issue.type} • {issue.priority}
                </p>
                <select
                  value={issue.status}
                  onChange={(event) =>
                    onStatusChange(issue, event.target.value as IssueStatus)
                  }
                  className="mt-3 w-full rounded-full border border-fog-300 bg-white px-2 py-1 text-[10px] uppercase tracking-widest text-ink-900"
                >
                  {statusOptions.map((value) => (
                    <option key={value} value={value}>
                      {formatStatusLabel(value)}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            {items.length === 0 && (
              <p className="text-xs text-ink-600">No issues.</p>
            )}
          </div>
        </div>
      );
    })}
  </div>
);
