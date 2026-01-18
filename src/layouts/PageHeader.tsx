export const PageHeader = () => (
  <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
    <div>
      <p className="text-sm uppercase tracking-[0.3em] text-ink-600">
        Workspace overview
      </p>
      <h2 className="mt-2 text-3xl font-semibold text-ink-900">
        Issue triage for Apollo Mobile
      </h2>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 rounded-full border border-fog-300 bg-white px-4 py-2">
        <span className="text-xs text-ink-600">Search</span>
        <input
          className="w-40 bg-transparent text-sm text-ink-900 outline-none"
          placeholder="ID, title, tag"
        />
      </div>
      <button className="rounded-full bg-ink-900 px-5 py-2 text-sm font-semibold text-white">
        New issue
      </button>
    </div>
  </header>
);
