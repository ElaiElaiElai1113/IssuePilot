import type { IssuePriority, IssueStatus, IssueType } from "../../types/workspace";

type IssuesFiltersProps = {
  search: string;
  status: IssueStatus | "all";
  type: IssueType | "all";
  priority: IssuePriority | "all";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: IssueStatus | "all") => void;
  onTypeChange: (value: IssueType | "all") => void;
  onPriorityChange: (value: IssuePriority | "all") => void;
};

const statusOptions: Array<IssueStatus | "all"> = [
  "all",
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
  "blocked",
  "cancelled",
];

const typeOptions: Array<IssueType | "all"> = [
  "all",
  "bug",
  "feature",
  "task",
  "improvement",
];

const priorityOptions: Array<IssuePriority | "all"> = [
  "all",
  "low",
  "medium",
  "high",
  "urgent",
];

export const IssuesFilters = ({
  search,
  status,
  type,
  priority,
  onSearchChange,
  onStatusChange,
  onTypeChange,
  onPriorityChange,
}: IssuesFiltersProps) => (
  <div className="flex flex-wrap items-center gap-3">
    <input
      value={search}
      onChange={(event) => onSearchChange(event.target.value)}
      placeholder="Search issues"
      className="w-full rounded-full border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900 md:w-64"
    />
    <select
      value={status}
      onChange={(event) => onStatusChange(event.target.value as IssueStatus | "all")}
      className="rounded-full border border-fog-300 bg-white px-3 py-2 text-xs text-ink-900"
    >
      {statusOptions.map((value) => (
        <option key={value} value={value}>
          Status: {value}
        </option>
      ))}
    </select>
    <select
      value={type}
      onChange={(event) => onTypeChange(event.target.value as IssueType | "all")}
      className="rounded-full border border-fog-300 bg-white px-3 py-2 text-xs text-ink-900"
    >
      {typeOptions.map((value) => (
        <option key={value} value={value}>
          Type: {value}
        </option>
      ))}
    </select>
    <select
      value={priority}
      onChange={(event) =>
        onPriorityChange(event.target.value as IssuePriority | "all")
      }
      className="rounded-full border border-fog-300 bg-white px-3 py-2 text-xs text-ink-900"
    >
      {priorityOptions.map((value) => (
        <option key={value} value={value}>
          Priority: {value}
        </option>
      ))}
    </select>
  </div>
);
