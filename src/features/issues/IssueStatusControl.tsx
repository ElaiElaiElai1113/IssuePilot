import type { IssueStatus } from "../../types/workspace";

type IssueStatusControlProps = {
  status: IssueStatus;
  disabled: boolean;
  onChange: (value: IssueStatus) => void;
};

const statusOptions: IssueStatus[] = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
  "blocked",
  "cancelled",
];

const formatStatusLabel = (value: IssueStatus) => {
  if (value === "todo") return "To Do";
  if (value === "in_progress") return "In Progress";
  if (value === "in_review") return "In Review";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
};

export const IssueStatusControl = ({
  status,
  disabled,
  onChange,
}: IssueStatusControlProps) => (
  <div className="flex items-center gap-3">
    <p className="text-xs uppercase tracking-[0.3em] text-ink-600">Status</p>
    <select
      value={status}
      onChange={(event) => onChange(event.target.value as IssueStatus)}
      disabled={disabled}
      className="rounded-full border border-fog-300 bg-white px-3 py-2 text-xs text-ink-900 disabled:opacity-60"
    >
      {statusOptions.map((value) => (
        <option key={value} value={value}>
          {formatStatusLabel(value)}
        </option>
      ))}
    </select>
  </div>
);
