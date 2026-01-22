-- IssuePilot schema + RLS for Supabase

create extension if not exists "pgcrypto";

create type public.workspace_role as enum ('owner', 'admin', 'member', 'viewer');
create type public.issue_type as enum ('bug', 'feature', 'task', 'improvement');
create type public.issue_status as enum (
  'backlog',
  'todo',
  'in_progress',
  'in_review',
  'done',
  'blocked',
  'cancelled'
);
create type public.issue_priority as enum ('low', 'medium', 'high', 'urgent');
create type public.issue_severity as enum ('minor', 'major', 'critical');

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role public.workspace_role not null default 'member',
  user_email text,
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text,
  is_archived boolean not null default false,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects
  add constraint projects_workspace_unique unique (id, workspace_id);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid not null,
  title text not null,
  description text,
  type public.issue_type not null default 'bug',
  status public.issue_status not null default 'backlog',
  priority public.issue_priority not null default 'medium',
  severity public.issue_severity,
  environment text,
  steps_to_reproduce text,
  expected_result text,
  actual_result text,
  reporter_id uuid references auth.users on delete set null,
  assignee_id uuid references auth.users on delete set null,
  tags text[] not null default '{}',
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint issues_severity_for_bugs
    check (type <> 'bug' or severity is not null),
  constraint issues_project_workspace_fkey
    foreign key (project_id, workspace_id)
    references public.projects (id, workspace_id)
    on delete cascade
);

create table public.issue_comments (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.issues(id) on delete cascade,
  user_id uuid references auth.users on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.issue_attachments (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.issues(id) on delete cascade,
  uploaded_by uuid references auth.users on delete set null,
  file_name text not null,
  file_path text not null,
  mime_type text,
  size bigint,
  created_at timestamptz not null default now()
);

create table public.issue_activity (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.issues(id) on delete cascade,
  user_id uuid references auth.users on delete set null,
  action text not null,
  from_value text,
  to_value text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.issue_filter_presets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  search text,
  status public.issue_status,
  type public.issue_type,
  priority public.issue_priority,
  created_at timestamptz not null default now()
);

create index on public.workspace_members (user_id);
create index on public.projects (workspace_id);
create index on public.issues (workspace_id);
create index on public.issues (project_id);
create index on public.issues (status);
create index on public.issue_comments (issue_id);
create index on public.issue_attachments (issue_id);
create index on public.issue_activity (issue_id);
create index on public.issue_filter_presets (workspace_id);
create index on public.issue_filter_presets (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.set_created_by()
returns trigger
language plpgsql
as $$
begin
  if new.created_by is null then
    new.created_by = auth.uid();
  end if;
  return new;
end;
$$;

create trigger workspaces_set_created_by
before insert on public.workspaces
for each row
execute function public.set_created_by();

create or replace function public.set_workspace_member_email()
returns trigger
language plpgsql
as $$
begin
  if new.user_email is null then
    new.user_email = auth.jwt() ->> 'email';
  end if;
  return new;
end;
$$;

create trigger workspace_members_set_email
before insert on public.workspace_members
for each row
execute function public.set_workspace_member_email();

create trigger workspaces_set_updated_at
before update on public.workspaces
for each row
execute function public.set_updated_at();

create trigger projects_set_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

create trigger issues_set_updated_at
before update on public.issues
for each row
execute function public.set_updated_at();

create or replace function public.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
  );
$$;

create or replace function public.has_workspace_role(
  p_workspace_id uuid,
  p_roles public.workspace_role[]
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
      and wm.role = any (p_roles)
  );
$$;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.projects enable row level security;
alter table public.issues enable row level security;
alter table public.issue_comments enable row level security;
alter table public.issue_attachments enable row level security;
alter table public.issue_activity enable row level security;
alter table public.issue_filter_presets enable row level security;

create policy "workspaces_select"
on public.workspaces
for select
using (public.is_workspace_member(id) or created_by = auth.uid());

create policy "workspaces_insert"
on public.workspaces
for insert
with check (auth.role() = 'authenticated');

create policy "workspaces_update"
on public.workspaces
for update
using (public.has_workspace_role(id, array['owner', 'admin']::public.workspace_role[]))
with check (public.has_workspace_role(id, array['owner', 'admin']::public.workspace_role[]));

create policy "workspaces_delete"
on public.workspaces
for delete
using (public.has_workspace_role(id, array['owner']::public.workspace_role[]));

create policy "workspace_members_select"
on public.workspace_members
for select
using (public.is_workspace_member(workspace_id));

create policy "workspace_members_insert"
on public.workspace_members
for insert
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]));

create policy "workspace_members_insert_self_owner"
on public.workspace_members
for insert
with check (
  auth.uid() = user_id
  and role = 'owner'::public.workspace_role
  and exists (
    select 1
    from public.workspaces w
    where w.id = workspace_id
      and w.created_by = auth.uid()
  )
);

create policy "workspace_members_update"
on public.workspace_members
for update
using (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]));

create policy "workspace_members_delete"
on public.workspace_members
for delete
using (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]));

create policy "projects_select"
on public.projects
for select
using (public.is_workspace_member(workspace_id));

create policy "projects_insert"
on public.projects
for insert
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]));

create policy "projects_update"
on public.projects
for update
using (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]));

create policy "projects_delete"
on public.projects
for delete
using (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]));

create policy "issues_select"
on public.issues
for select
using (public.is_workspace_member(workspace_id));

create policy "issues_insert"
on public.issues
for insert
with check (public.has_workspace_role(workspace_id, array['owner', 'admin', 'member']::public.workspace_role[]));

create policy "issues_update"
on public.issues
for update
using (public.has_workspace_role(workspace_id, array['owner', 'admin', 'member']::public.workspace_role[]))
with check (public.has_workspace_role(workspace_id, array['owner', 'admin', 'member']::public.workspace_role[]));

create policy "issues_delete"
on public.issues
for delete
using (public.has_workspace_role(workspace_id, array['owner', 'admin']::public.workspace_role[]));

create policy "issue_comments_select"
on public.issue_comments
for select
using (
  exists (
    select 1
    from public.issues i
    where i.id = issue_comments.issue_id
      and public.is_workspace_member(i.workspace_id)
  )
);

create policy "issue_comments_insert"
on public.issue_comments
for insert
with check (
  exists (
    select 1
    from public.issues i
    where i.id = issue_comments.issue_id
      and public.has_workspace_role(i.workspace_id, array['owner', 'admin', 'member']::public.workspace_role[])
  )
);

create policy "issue_comments_delete"
on public.issue_comments
for delete
using (
  exists (
    select 1
    from public.issues i
    where i.id = issue_comments.issue_id
      and public.has_workspace_role(i.workspace_id, array['owner', 'admin']::public.workspace_role[])
  )
);

create policy "issue_attachments_select"
on public.issue_attachments
for select
using (
  exists (
    select 1
    from public.issues i
    where i.id = issue_attachments.issue_id
      and public.is_workspace_member(i.workspace_id)
  )
);

create policy "issue_attachments_insert"
on public.issue_attachments
for insert
with check (
  exists (
    select 1
    from public.issues i
    where i.id = issue_attachments.issue_id
      and public.has_workspace_role(i.workspace_id, array['owner', 'admin', 'member']::public.workspace_role[])
  )
);

create policy "issue_attachments_delete"
on public.issue_attachments
for delete
using (
  exists (
    select 1
    from public.issues i
    where i.id = issue_attachments.issue_id
      and public.has_workspace_role(i.workspace_id, array['owner', 'admin']::public.workspace_role[])
  )
);

create policy "issue_activity_select"
on public.issue_activity
for select
using (
  exists (
    select 1
    from public.issues i
    where i.id = issue_activity.issue_id
      and public.is_workspace_member(i.workspace_id)
  )
);

create policy "issue_activity_insert"
on public.issue_activity
for insert
with check (
  exists (
    select 1
    from public.issues i
    where i.id = issue_activity.issue_id
      and public.has_workspace_role(i.workspace_id, array['owner', 'admin', 'member']::public.workspace_role[])
  )
);

create policy "issue_filter_presets_select"
on public.issue_filter_presets
for select
using (
  user_id = auth.uid()
  and public.is_workspace_member(workspace_id)
);

create policy "issue_filter_presets_insert"
on public.issue_filter_presets
for insert
with check (
  user_id = auth.uid()
  and public.has_workspace_role(workspace_id, array['owner', 'admin', 'member']::public.workspace_role[])
);

create policy "issue_filter_presets_delete"
on public.issue_filter_presets
for delete
using (user_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('issue-attachments', 'issue-attachments', false)
on conflict (id) do nothing;

create policy "issue_attachments_bucket_read"
on storage.objects
for select
using (
  bucket_id = 'issue-attachments'
  and auth.role() = 'authenticated'
);

create policy "issue_attachments_bucket_insert"
on storage.objects
for insert
with check (
  bucket_id = 'issue-attachments'
  and auth.role() = 'authenticated'
);

create policy "issue_attachments_bucket_delete"
on storage.objects
for delete
using (
  bucket_id = 'issue-attachments'
  and auth.role() = 'authenticated'
);
