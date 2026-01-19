import { useState } from "react";

import type { IssueComment } from "../../types/workspace";

type IssueCommentsProps = {
  comments: IssueComment[];
  isLoading: boolean;
  canComment: boolean;
  onAddComment: (body: string) => void;
};

export const IssueComments = ({
  comments,
  isLoading,
  canComment,
  onAddComment,
}: IssueCommentsProps) => {
  const [body, setBody] = useState("");

  return (
    <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
      <h3 className="text-lg font-semibold text-ink-900">Comments</h3>
      <div className="mt-4 space-y-3 text-sm text-ink-700">
        {isLoading && <p className="text-xs text-ink-600">Loading comments...</p>}
        {!isLoading && comments.length === 0 && (
          <p className="text-xs text-ink-600">No comments yet.</p>
        )}
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="rounded-2xl border border-fog-200 bg-white px-4 py-3"
          >
            <p className="text-xs text-ink-600">{comment.user_id ?? "Unknown"}</p>
            <p className="mt-2 text-sm text-ink-900">{comment.body}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-2">
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Add a comment"
          className="h-24 w-full resize-none rounded-2xl border border-fog-300 bg-white px-4 py-2 text-sm text-ink-900"
          disabled={!canComment}
        />
        <button
          className="rounded-full bg-ink-900 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-60"
          disabled={!canComment || !body.trim()}
          onClick={() => {
            const trimmed = body.trim();
            if (!trimmed) return;
            onAddComment(trimmed);
            setBody("");
          }}
        >
          Add comment
        </button>
      </div>
    </div>
  );
};
