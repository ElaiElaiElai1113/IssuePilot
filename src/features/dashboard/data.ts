export const stats = [
  { label: "Open issues", value: "128", trend: "+12 this week" },
  { label: "In review", value: "18", trend: "6 awaiting QA" },
  { label: "Avg resolution", value: "3.4d", trend: "Down 14%" },
  { label: "Reopened", value: "7", trend: "Last 30 days" },
];

export const kanban = [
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

export const activity = [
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
