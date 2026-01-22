import type { Project } from "../types/workspace";

import { ProjectsPanel } from "../features/projects/ProjectsPanel";
import { PageHeader } from "../layouts/PageHeader";

type ProjectsPageProps = {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  membersCount: number;
  membersLoading: boolean;
  hasWorkspace: boolean;
  onCreate: (name: string, description?: string) => void;
  onToggleArchive: (projectId: string, isArchived: boolean) => void;
};

export const ProjectsPage = ({
  projects,
  isLoading,
  error,
  membersCount,
  membersLoading,
  hasWorkspace,
  onCreate,
  onToggleArchive,
}: ProjectsPageProps) => (
  <>
    <PageHeader eyebrow="Projects" title="Organize delivery streams" />
    <section className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <ProjectsPanel
        projects={projects}
        isLoading={isLoading}
        error={error}
        hasWorkspace={hasWorkspace}
        onCreate={onCreate}
        onToggleArchive={onToggleArchive}
      />
      <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
        <h3 className="text-lg font-semibold text-ink-900">Workspace</h3>
        <p className="mt-2 text-sm text-ink-700">
          {membersLoading ? "Loading members..." : `${membersCount} members`}
        </p>
      </div>
    </section>
  </>
);
