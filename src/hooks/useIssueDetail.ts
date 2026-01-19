import { useEffect, useMemo, useState } from "react";

import type { User } from "@supabase/supabase-js";

import { supabase } from "../lib/supabase";
import type { Issue, IssueActivity, IssueComment, IssueStatus } from "../types/workspace";

export type IssueDetail = {
  comments: IssueComment[];
  activity: IssueActivity[];
  loading: boolean;
  error: string | null;
};

const initialState: IssueDetail = {
  comments: [],
  activity: [],
  loading: false,
  error: null,
};

export const useIssueDetail = (issue: Issue | null, user: User | null) => {
  const [state, setState] = useState<IssueDetailState>(initialState);

  const issueId = issue?.id ?? null;

  const canMutate = useMemo(() => Boolean(issueId && user), [issueId, user]);

  useEffect(() => {
    let isMounted = true;

    const loadDetail = async () => {
      if (!issueId) {
        if (isMounted) setState(initialState);
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));

      const [{ data: comments, error: commentsError }, { data: activity, error: activityError }] =
        await Promise.all([
          supabase
            .from("issue_comments")
            .select("id,issue_id,user_id,body,created_at")
            .eq("issue_id", issueId)
            .order("created_at", { ascending: false }),
          supabase
            .from("issue_activity")
            .select("id,issue_id,user_id,action,from_value,to_value,created_at")
            .eq("issue_id", issueId)
            .order("created_at", { ascending: false }),
        ]);

      if (!isMounted) return;

      const errorMessage = commentsError?.message || activityError?.message || null;
      if (errorMessage) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: errorMessage,
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        comments: comments ?? [],
        activity: activity ?? [],
        loading: false,
      }));
    };

    loadDetail();

    return () => {
      isMounted = false;
    };
  }, [issueId]);

  const addComment = async (body: string) => {
    if (!issueId || !user) return { error: "Sign in to comment." };

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { data, error } = await supabase
      .from("issue_comments")
      .insert({
        issue_id: issueId,
        user_id: user.id,
        body,
      })
      .select("id,issue_id,user_id,body,created_at")
      .single();

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    const { data: activityEntry } = await supabase
      .from("issue_activity")
      .insert({
        issue_id: issueId,
        user_id: user.id,
        action: "comment_added",
        from_value: null,
        to_value: null,
      })
      .select("id,issue_id,user_id,action,from_value,to_value,created_at")
      .single();

    setState((prev) => ({
      ...prev,
      comments: [data, ...prev.comments],
      activity: activityEntry ? [activityEntry, ...prev.activity] : prev.activity,
      loading: false,
    }));

    return { error: null };
  };

  const updateStatus = async (nextStatus: IssueStatus) => {
    if (!issueId || !issue || !user) return { error: "Sign in to update status." };

    if (issue.status === nextStatus) return { error: null };

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { error } = await supabase
      .from("issues")
      .update({ status: nextStatus })
      .eq("id", issueId);

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    const { data: activityEntry } = await supabase
      .from("issue_activity")
      .insert({
        issue_id: issueId,
        user_id: user.id,
        action: "status_changed",
        from_value: issue.status,
        to_value: nextStatus,
      })
      .select("id,issue_id,user_id,action,from_value,to_value,created_at")
      .single();

    setState((prev) => ({
      ...prev,
      activity: activityEntry ? [activityEntry, ...prev.activity] : prev.activity,
      loading: false,
    }));
    return { error: null };
  };

  const updateAssignee = async (nextAssigneeId: string | null) => {
    if (!issueId || !issue || !user) return { error: "Sign in to update assignee." };

    if (issue.assignee_id === nextAssigneeId) return { error: null };

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { error } = await supabase
      .from("issues")
      .update({ assignee_id: nextAssigneeId })
      .eq("id", issueId);

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    const { data: activityEntry } = await supabase
      .from("issue_activity")
      .insert({
        issue_id: issueId,
        user_id: user.id,
        action: "assignee_changed",
        from_value: issue.assignee_id,
        to_value: nextAssigneeId,
      })
      .select("id,issue_id,user_id,action,from_value,to_value,created_at")
      .single();

    setState((prev) => ({
      ...prev,
      activity: activityEntry ? [activityEntry, ...prev.activity] : prev.activity,
      loading: false,
    }));

    return { error: null };
  };

  return {
    ...state,
    canMutate,
    addComment,
    updateStatus,
    updateAssignee,
  };
};
