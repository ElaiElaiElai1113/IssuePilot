export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";

export type Workspace = {
  id: string;
  name: string;
  slug: string | null;
  created_at: string;
};

export type WorkspaceMember = {
  user_id: string;
  user_email: string | null;
  role: WorkspaceRole;
  created_at: string;
};

export type Project = {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  is_archived: boolean;
  created_at: string;
};

export type IssueStatus =
  | "backlog"
  | "todo"
  | "in_progress"
  | "in_review"
  | "done"
  | "blocked"
  | "cancelled";

export type IssueType = "bug" | "feature" | "task" | "improvement";

export type IssuePriority = "low" | "medium" | "high" | "urgent";

export type IssueSeverity = "minor" | "major" | "critical";

export type Issue = {
  id: string;
  workspace_id: string;
  project_id: string;
  title: string;
  description: string | null;
  type: IssueType;
  status: IssueStatus;
  priority: IssuePriority;
  severity: IssueSeverity | null;
  tags: string[];
  reporter_id: string | null;
  assignee_id: string | null;
  created_at: string;
  updated_at: string;
};

export type IssueComment = {
  id: string;
  issue_id: string;
  user_id: string | null;
  body: string;
  created_at: string;
};

export type IssueActivity = {
  id: string;
  issue_id: string;
  user_id: string | null;
  action: string;
  from_value: string | null;
  to_value: string | null;
  created_at: string;
};

export type IssueAttachment = {
  id: string;
  issue_id: string;
  uploaded_by: string | null;
  file_name: string;
  file_path: string;
  mime_type: string | null;
  size: number | null;
  created_at: string;
};

export type IssueFilterPreset = {
  id: string;
  workspace_id: string;
  user_id: string;
  name: string;
  search: string | null;
  status: IssueStatus | null;
  type: IssueType | null;
  priority: IssuePriority | null;
  created_at: string;
};
