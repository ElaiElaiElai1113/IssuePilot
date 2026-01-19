import type { Issue } from "../../types/workspace";

type AnalyticsPanelProps = {
  issues: Issue[];
};

const groupCount = (items: Issue[], key: keyof Issue) => {
  return items.reduce<Record<string, number>>((acc, item) => {
    const value = String(item[key] ?? "unknown");
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
};

const renderBars = (entries: Array<[string, number]>) => {
  const max = Math.max(1, ...entries.map(([, count]) => count));
  return entries.map(([label, count]) => (
    <div key={label} className="space-y-1">
      <div className="flex items-center justify-between text-xs text-ink-600">
        <span className="uppercase tracking-[0.3em]">{label}</span>
        <span>{count}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-fog-200">
        <div
          className="h-2 rounded-full bg-ink-900"
          style={{ width: `${(count / max) * 100}%` }}
        />
      </div>
    </div>
  ));
};

const computeAvgResolutionDays = (issues: Issue[]) => {
  const done = issues.filter((issue) => issue.status === "done");
  if (done.length === 0) return "0d";
  const totalMs = done.reduce((sum, issue) => {
    const created = new Date(issue.created_at).getTime();
    const updated = new Date(issue.updated_at).getTime();
    return sum + Math.max(0, updated - created);
  }, 0);
  const avgDays = totalMs / done.length / (1000 * 60 * 60 * 24);
  return `${avgDays.toFixed(1)}d`;
};

export const AnalyticsPanel = ({ issues }: AnalyticsPanelProps) => {
  const byStatus = Object.entries(groupCount(issues, "status"));
  const byType = Object.entries(groupCount(issues, "type"));
  const bySeverity = Object.entries(
    groupCount(issues.filter((issue) => issue.type === "bug"), "severity")
  );
  const byAssignee = Object.entries(groupCount(issues, "assignee_id")).map(
    ([label, count]) => [label === "null" ? "unassigned" : label, count] as [
      string,
      number
    ]
  );
  const avgResolution = computeAvgResolutionDays(issues);

  return (
    <section className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
        <h3 className="text-lg font-semibold text-ink-900">
          Analytics snapshot
        </h3>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
              Issues by status
            </p>
            <div className="mt-3 space-y-3">{renderBars(byStatus)}</div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
              Issues by type
            </p>
            <div className="mt-3 space-y-3">{renderBars(byType)}</div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
              Bug severity
            </p>
            <div className="mt-3 space-y-3">
              {bySeverity.length === 0 ? (
                <p className="text-xs text-ink-600">No bugs yet.</p>
              ) : (
                renderBars(bySeverity)
              )}
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
              Workload by assignee
            </p>
            <div className="mt-3 space-y-3">{renderBars(byAssignee)}</div>
          </div>
        </div>
      </div>
      <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
        <h3 className="text-lg font-semibold text-ink-900">
          Resolution time
        </h3>
        <p className="mt-2 text-sm text-ink-700">
          Average time from creation to done.
        </p>
        <div className="mt-6 rounded-2xl bg-ink-900 p-5 text-white">
          <p className="text-xs uppercase tracking-[0.3em] text-white/70">
            Avg resolution
          </p>
          <p className="mt-2 text-4xl font-semibold">{avgResolution}</p>
        </div>
      </div>
    </section>
  );
};
