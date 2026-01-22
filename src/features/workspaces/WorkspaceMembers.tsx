import type { WorkspaceMember } from "../../types/workspace";

type WorkspaceMembersProps = {
  members: WorkspaceMember[];
  isLoading: boolean;
};

export const WorkspaceMembers = ({
  members,
  isLoading,
}: WorkspaceMembersProps) => (
  <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold text-ink-900">Workspace members</h3>
      <span className="text-xs uppercase tracking-[0.3em] text-ink-600">
        {members.length}
      </span>
    </div>
    <div className="mt-4 space-y-3 text-sm text-ink-700">
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={`member-skeleton-${index}`}
              className="h-12 animate-pulse rounded-2xl border border-fog-200 bg-fog-100"
            />
          ))}
        </div>
      )}
      {!isLoading && members.length === 0 && (
        <p className="text-xs text-ink-600">No members yet.</p>
      )}
      {members.map((member) => (
        <div
          key={member.user_id}
          className="flex items-center justify-between rounded-2xl border border-fog-200 bg-white px-4 py-3"
        >
          <span className="text-xs font-semibold text-ink-900">
            {member.user_email ?? member.user_id}
          </span>
          <span className="rounded-full bg-fog-200 px-2 py-0.5 text-xs text-ink-700">
            {member.role}
          </span>
        </div>
      ))}
    </div>
  </div>
);
