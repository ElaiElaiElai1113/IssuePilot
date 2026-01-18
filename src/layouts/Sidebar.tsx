const navItems = ["Dashboard", "Issues", "Projects", "Team", "Reports"];

export const Sidebar = () => (
  <aside className="hidden w-64 flex-col gap-8 border-r border-fog-300 bg-white/70 px-6 py-8 backdrop-blur lg:flex">
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-ink-600">IssuePilot</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink-900">QA Command</h1>
    </div>

    <nav className="space-y-3 text-sm text-ink-700">
      {navItems.map((item) => (
        <button
          key={item}
          className={`flex w-full items-center justify-between rounded-full px-4 py-2 transition ${
            item === "Dashboard" ? "bg-ink-900 text-white" : "hover:bg-fog-200"
          }`}
        >
          <span>{item}</span>
          {item === "Issues" && (
            <span className="rounded-full bg-fog-200 px-2 py-0.5 text-xs text-ink-700">
              42
            </span>
          )}
        </button>
      ))}
    </nav>

    <div className="mt-auto rounded-2xl border border-fog-200 bg-white p-4 text-sm text-ink-700">
      <p className="font-semibold text-ink-900">Workspace</p>
      <p className="mt-1">Nova Labs • 3 projects</p>
      <button className="mt-3 w-full rounded-full border border-ink-900 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-ink-900">
        Switch
      </button>
    </div>
  </aside>
);
