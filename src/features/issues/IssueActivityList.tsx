import type { IssueActivity } from "../../types/workspace";

type IssueActivityListProps = {
  activity: IssueActivity[];
  isLoading: boolean;
};

const formatAction = (value: string) => value.replace(/_/g, " ");

export const IssueActivityList = ({
  activity,
  isLoading,
}: IssueActivityListProps) => (
  <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
    <h3 className="text-lg font-semibold text-ink-900">Activity</h3>
    <div className="mt-4 space-y-3 text-sm text-ink-700">
      {isLoading && <p className="text-xs text-ink-600">Loading activity...</p>}
      {!isLoading && activity.length === 0 && (
        <p className="text-xs text-ink-600">No activity yet.</p>
      )}
      {activity.map((entry) => (
        <div
          key={entry.id}
          className="rounded-2xl border border-fog-200 bg-white px-4 py-3"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
            {formatAction(entry.action)}
          </p>
          <p className="mt-2 text-sm text-ink-900">
            {entry.from_value && entry.to_value
              ? `${entry.from_value} → ${entry.to_value}`
              : entry.to_value ?? "Update recorded"}
          </p>
        </div>
      ))}
    </div>
  </div>
);
