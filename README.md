# IssuePilot

IssuePilot is a Vite + React + Supabase SaaS app for multi-workspace issue tracking with structured QA fields, audit trails, and analytics.

## Features
- Multi-workspace and multi-project structure
- Structured issues with status, type, priority, severity, tags, and QA fields
- Workspace members with role-based access control (RLS)
- Issue detail with comments, attachments, and activity timeline
- Kanban and list views
- Analytics dashboard from live data

## Tech Stack
- Frontend: React + TypeScript + Vite + Tailwind
- Backend: Supabase (Postgres, Auth, Storage, RLS)

## Architecture Notes

### Frontend Structure
- `src/app/`: entry point and router
- `src/pages/`: page-level views (dashboard, issues, projects)
- `src/features/`: domain modules (auth, issues, projects, workspaces, dashboard)
- `src/hooks/`: Supabase data access and UI state
- `src/layouts/`: app shell and layout primitives
- `src/components/`: shared UI components
- `src/types/`: shared TypeScript types

### Data Flow
- Supabase client lives in `src/lib/supabase.ts`
- Data hooks read/write via Supabase with RLS enforcing workspace scoping
- UI components are stateless and receive data + callbacks

### Database
Schema and policies live in `supabase/schema.sql`. Core tables:
- `workspaces`
- `workspace_members`
- `projects`
- `issues`
- `issue_comments`
- `issue_attachments`
- `issue_activity`

### RLS Highlights
- Access scoped by workspace membership
- Owners/admins can manage members and projects
- Members can create/update issues, comments, attachments

### Storage
- Attachments stored in Supabase Storage bucket `issue-attachments`
- Metadata stored in `issue_attachments`

## Local Setup
1) Install dependencies
```
npm install
```

2) Create `.env` (see `.env.example`)
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

3) Run dev server
```
npm run dev
```

## Supabase Setup
- Run `supabase/schema.sql` in the Supabase SQL editor
- Create Storage bucket `issue-attachments` if it does not exist

## Scripts
- `npm run dev` - start Vite
- `npm run build` - production build
- `npm run preview` - preview build

## Screenshots
- Add screenshots in `docs/` and reference them here.

## Deployment
- Frontend: Vercel
- Backend: Supabase

## Roadmap
- Assignments UX polish
- Realtime updates
- Notification/mentions
