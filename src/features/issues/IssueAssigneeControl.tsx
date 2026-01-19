import type { WorkspaceMember } from "../../types/workspace";

type IssueAssigneeControlProps = {
  assigneeId: string | null;
  members: WorkspaceMember[];
  disabled: boolean;
  onChange: (value: string | null) => void;
};

export const IssueAssigneeControl = ({
  assigneeId,
  members,
  disabled,
  onChange,
}: IssueAssigneeControlProps) => (
  <div className="flex items-center gap-3">
    <p className="text-xs uppercase tracking-[0.3em] text-ink-600">Assignee</p>
    <select
      value={assigneeId ?? ""}
      onChange={(event) => onChange(event.target.value || null)}
      disabled={disabled}
      className="rounded-full border border-fog-300 bg-white px-3 py-2 text-xs text-ink-900 disabled:opacity-60"
    >
      <option value="">Unassigned</option>
      {members.map((member) => (
        <option key={member.user_id} value={member.user_id}>
          {member.user_email ?? member.user_id}
        </option>
      ))}
    </select>
  </div>
);
