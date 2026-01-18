const stats = [
  { label: "Open issues", value: "128", trend: "+12 this week" },
  { label: "In review", value: "18", trend: "6 awaiting QA" },
  { label: "Avg resolution", value: "3.4d", trend: "Down 14%" },
  { label: "Reopened", value: "7", trend: "Last 30 days" },
];

const kanban = [
  {
    title: "Backlog",
    count: 26,
    items: ["Mobile login regression", "Export CSV format", "Broken dashboard filter"],
  },
  {
    title: "In Progress",
    count: 9,
    items: ["Billing webhook retries", "Workspace invites", "Offline mode QA"],
  },
  {
    title: "In Review",
    count: 5,
    items: ["Android crash on attach", "Role permissions audit"],
  },
  {
    title: "Done",
    count: 41,
    items: ["Search indexing", "Slack sync updates"],
  },
];

const activity = [
  {
    title: "Bug #239 moved to In Review",
    meta: "Riley changed status from In Progress • 12m ago",
  },
  {
    title: "Feature #118 assigned to you",
    meta: "Nina updated assignee • 1h ago",
  },
  {
    title: "Attachment added to Bug #214",
    meta: "Diego uploaded ios-crash.mov • 3h ago",
  },
];

function App() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-fog-100 via-white to-fog-200 text-ink-900">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-accent-500/15 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-ink-700/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1400px]">
        <aside className="hidden w-64 flex-col gap-8 border-r border-fog-300 bg-white/70 px-6 py-8 backdrop-blur lg:flex">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-ink-600">
              IssuePilot
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-ink-900">
              QA Command
            </h1>
          </div>

          <nav className="space-y-3 text-sm text-ink-700">
            {["Dashboard", "Issues", "Projects", "Team", "Reports"].map((item) => (
              <button
                key={item}
                className={`flex w-full items-center justify-between rounded-full px-4 py-2 transition ${
                  item === "Dashboard"
                    ? "bg-ink-900 text-white"
                    : "hover:bg-fog-200"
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

        <main className="flex-1 px-6 py-8 lg:px-10">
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

          <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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

          <section className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-ink-900">
                  Workflow snapshot
                </h3>
                <button className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-600">
                  View board
                </button>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {kanban.map((column) => (
                  <div
                    key={column.title}
                    className="rounded-2xl border border-fog-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-ink-900">
                        {column.title}
                      </span>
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

            <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-ink-900">
                  Live activity
                </h3>
                <button className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-600">
                  View all
                </button>
              </div>
              <div className="mt-6 space-y-4">
                {activity.map((entry) => (
                  <div
                    key={entry.title}
                    className="rounded-2xl border border-fog-200 bg-white px-4 py-3"
                  >
                    <p className="text-sm font-semibold text-ink-900">
                      {entry.title}
                    </p>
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
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
