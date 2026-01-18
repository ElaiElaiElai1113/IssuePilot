type ActivityItem = {
  title: string;
  meta: string;
};

type ActivityFeedProps = {
  items: ActivityItem[];
};

export const ActivityFeed = ({ items }: ActivityFeedProps) => (
  <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold text-ink-900">Live activity</h3>
      <button className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-600">
        View all
      </button>
    </div>
    <div className="mt-6 space-y-4">
      {items.map((entry) => (
        <div
          key={entry.title}
          className="rounded-2xl border border-fog-200 bg-white px-4 py-3"
        >
          <p className="text-sm font-semibold text-ink-900">{entry.title}</p>
          <p className="mt-1 text-xs text-ink-600">{entry.meta}</p>
        </div>
      ))}
    </div>
    <div className="mt-6 rounded-2xl bg-ink-900 p-4 text-sm text-white">
      <p className="text-xs uppercase tracking-[0.3em] text-white/70">
        QA focus
      </p>
      <p className="mt-2 font-semibold">
        12 blockers need evidence before triage.
      </p>
      <button className="mt-3 rounded-full border border-white/50 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-white">
        Review blockers
      </button>
    </div>
  </div>
);
