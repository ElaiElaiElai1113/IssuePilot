import type { Issue, IssueStatus } from "../../types/workspace";

type Stat = {
  label: string;
  value: string;
  trend: string;
};

type Column = {
  title: string;
  count: number;
  items: string[];
};

type ActivityItem = {
  title: string;
  meta: string;
};

const columns: Array<{ status: IssueStatus; title: string }> = [
  { status: "backlog", title: "Backlog" },
  { status: "in_progress", title: "In Progress" },
  { status: "in_review", title: "In Review" },
  { status: "done", title: "Done" },
];

export const buildDashboardMetrics = (issues: Issue[]) => {
  const openIssues = issues.filter(
    (issue) => !["done", "cancelled"].includes(issue.status)
  );
  const inReview = issues.filter((issue) => issue.status === "in_review");
  const highPriority = issues.filter((issue) =>
    ["high", "urgent"].includes(issue.priority)
  );
  const blocked = issues.filter((issue) => issue.status === "blocked");

  const stats: Stat[] = [
    { label: "Open issues", value: String(openIssues.length), trend: "Live" },
    { label: "In review", value: String(inReview.length), trend: "Live" },
    { label: "High priority", value: String(highPriority.length), trend: "Live" },
    { label: "Blocked", value: String(blocked.length), trend: "Live" },
  ];

  const kanban: Column[] = columns.map((column) => {
    const list = issues.filter((issue) => issue.status === column.status);
    return {
      title: column.title,
      count: list.length,
      items: list.slice(0, 3).map((issue) => issue.title),
    };
  });

  const activity: ActivityItem[] = issues
    .slice(0)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 3)
    .map((issue) => ({
      title: `Issue created: ${issue.title}`,
      meta: new Date(issue.created_at).toLocaleString(),
    }));

  return { stats, kanban, activity };
};
