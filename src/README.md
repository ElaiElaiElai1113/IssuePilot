# IssuePilot Frontend Structure

## app
Root application shell and routing composition.

## components
Reusable UI components shared across features.

## features
Domain-driven modules grouped by core product areas:
- auth
- workspaces
- projects
- issues
- dashboard

## hooks
Shared React hooks for data access and UI state.

## layouts
Layout wrappers (navigation, workspace shell, settings layout).

## types
Shared TypeScript types and API contracts.

## lib
Client singletons and utility helpers (Supabase, date, formatting).
