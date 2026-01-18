type WorkflowColumn = {
  title: string;
  count: number;
  items: string[];
};

type WorkflowSnapshotProps = {
  columns: WorkflowColumn[];
};

export const WorkflowSnapshot = ({ columns }: WorkflowSnapshotProps) => (
  <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold text-ink-900">Workflow snapshot</h3>
      <button className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-600">
        View board
      </button>
    </div>
    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {columns.map((column) => (
        <div
          key={column.title}
          className="rounded-2xl border border-fog-200 bg-white p-4"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-ink-900">{column.title}</span>
            <span className="rounded-full bg-fog-200 px-2 py-0.5 text-xs text-ink-700">
              {column.count}
            </span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-ink-700">
            {column.items.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-fog-200 bg-fog-100 px-3 py-2"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
);
