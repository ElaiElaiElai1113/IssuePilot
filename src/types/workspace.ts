export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";

export type Workspace = {
  id: string;
  name: string;
  slug: string | null;
  created_at: string;
};

export type WorkspaceMember = {
  user_id: string;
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
