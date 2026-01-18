type Stat = {
  label: string;
  value: string;
  trend: string;
};

type StatsGridProps = {
  stats: Stat[];
};

export const StatsGrid = ({ stats }: StatsGridProps) => (
  <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
    {stats.map((item) => (
      <div
        key={item.label}
        className="rounded-2xl border border-fog-200 bg-white/80 p-5 shadow-sm"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
          {item.label}
        </p>
        <p className="mt-2 text-3xl font-semibold text-ink-900">
          {item.value}
        </p>
        <p className="mt-2 text-xs text-ink-600">{item.trend}</p>
      </div>
    ))}
  </section>
);
