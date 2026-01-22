import { useEffect, useMemo, useState } from "react";

import type { User } from "@supabase/supabase-js";

import { supabase } from "../lib/supabase";
import type {
  Issue,
  IssueFilterPreset,
  IssuePriority,
  IssueSeverity,
  IssueStatus,
  IssueType,
} from "../types/workspace";

type IssueFilters = {
  search: string;
  status: IssueStatus | "all";
  type: IssueType | "all";
  priority: IssuePriority | "all";
};

type IssuesState = {
  issues: Issue[];
  loading: boolean;
  error: string | null;
  filters: IssueFilters;
  presets: IssueFilterPreset[];
  presetsLoading: boolean;
  presetsError: string | null;
};

const initialState: IssuesState = {
  issues: [],
  loading: false,
  error: null,
  filters: {
    search: "",
    status: "all",
    type: "all",
    priority: "all",
  },
  presets: [],
  presetsLoading: false,
  presetsError: null,
};

export const useIssues = (workspaceId: string | null, user: User | null) => {
  const [state, setState] = useState<IssuesState>(initialState);

  const filteredIssues = useMemo(() => {
    return state.issues.filter((issue) => {
      const matchesSearch =
        !state.filters.search ||
        issue.title.toLowerCase().includes(state.filters.search.toLowerCase()) ||
        (issue.description ?? "")
          .toLowerCase()
          .includes(state.filters.search.toLowerCase());
      const matchesStatus =
        state.filters.status === "all" || issue.status === state.filters.status;
      const matchesType =
        state.filters.type === "all" || issue.type === state.filters.type;
      const matchesPriority =
        state.filters.priority === "all" ||
        issue.priority === state.filters.priority;

      return matchesSearch && matchesStatus && matchesType && matchesPriority;
    });
  }, [state.filters, state.issues]);

  useEffect(() => {
    let isMounted = true;

    const loadIssues = async () => {
      if (!workspaceId) {
        if (isMounted) {
          setState(initialState);
        }
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));
      const { data, error } = await supabase
        .from("issues")
        .select(
          "id,workspace_id,project_id,title,description,type,status,priority,severity,tags,reporter_id,assignee_id,created_at,updated_at"
        )
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        setState((prev) => ({ ...prev, loading: false, error: error.message }));
        return;
      }

      setState((prev) => ({
        ...prev,
        issues: data ?? [],
        loading: false,
      }));
    };

    loadIssues();

    return () => {
      isMounted = false;
    };
  }, [workspaceId]);

  useEffect(() => {
    let isMounted = true;

    const loadPresets = async () => {
      if (!workspaceId || !user) {
        if (isMounted) {
          setState((prev) => ({
            ...prev,
            presets: [],
            presetsLoading: false,
            presetsError: null,
          }));
        }
        return;
      }

      setState((prev) => ({ ...prev, presetsLoading: true, presetsError: null }));
      const { data, error } = await supabase
        .from("issue_filter_presets")
        .select(
          "id,workspace_id,user_id,name,search,status,type,priority,created_at"
        )
        .eq("workspace_id", workspaceId)
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (!isMounted) return;

      if (error) {
        setState((prev) => ({
          ...prev,
          presetsLoading: false,
          presetsError: error.message,
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        presets: data ?? [],
        presetsLoading: false,
      }));
    };

    loadPresets();

    return () => {
      isMounted = false;
    };
  }, [workspaceId, user?.id]);

  const setSearch = (value: string) => {
    setState((prev) => ({
      ...prev,
      filters: { ...prev.filters, search: value },
    }));
  };

  const setStatus = (value: IssueStatus | "all") => {
    setState((prev) => ({
      ...prev,
      filters: { ...prev.filters, status: value },
    }));
  };

  const setType = (value: IssueType | "all") => {
    setState((prev) => ({
      ...prev,
      filters: { ...prev.filters, type: value },
    }));
  };

  const setPriority = (value: IssuePriority | "all") => {
    setState((prev) => ({
      ...prev,
      filters: { ...prev.filters, priority: value },
    }));
  };

  const createIssue = async (input: {
    projectId: string;
    title: string;
    description?: string;
    type: IssueType;
    priority: IssuePriority;
    severity?: IssueSeverity;
    tags: string[];
  }) => {
    if (!workspaceId) return { error: "Select a workspace first." };

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { data, error } = await supabase
      .from("issues")
      .insert({
        workspace_id: workspaceId,
        project_id: input.projectId,
        title: input.title,
        description: input.description ?? null,
        type: input.type,
        priority: input.priority,
        severity: input.type === "bug" ? input.severity ?? null : null,
        tags: input.tags,
        reporter_id: user?.id ?? null,
      })
      .select(
        "id,workspace_id,project_id,title,description,type,status,priority,severity,tags,reporter_id,assignee_id,created_at,updated_at"
      )
      .single();

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    setState((prev) => ({
      ...prev,
      issues: [data, ...prev.issues],
      loading: false,
    }));

    return { error: null };
  };

  const updateIssueStatus = (issueId: string, status: IssueStatus) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((issue) =>
        issue.id === issueId ? { ...issue, status } : issue
      ),
    }));
  };

  const updateIssueAssignee = (issueId: string, assigneeId: string | null) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((issue) =>
        issue.id === issueId ? { ...issue, assignee_id: assigneeId } : issue
      ),
    }));
  };

  const updateIssueStatusRemote = async (
    issue: Issue,
    nextStatus: IssueStatus
  ) => {
    if (!user) return { error: "Sign in to update status." };
    if (issue.status === nextStatus) return { error: null };

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { error } = await supabase
      .from("issues")
      .update({ status: nextStatus })
      .eq("id", issue.id);

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    await supabase.from("issue_activity").insert({
      issue_id: issue.id,
      user_id: user.id,
      action: "status_changed",
      from_value: issue.status,
      to_value: nextStatus,
    });

    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((item) =>
        item.id === issue.id ? { ...item, status: nextStatus } : item
      ),
      loading: false,
    }));

    return { error: null };
  };

  const createPreset = async (name: string) => {
    if (!workspaceId) return { error: "Select a workspace first." };
    if (!user) return { error: "Sign in to save filters." };

    setState((prev) => ({ ...prev, presetsLoading: true, presetsError: null }));
    const { data, error } = await supabase
      .from("issue_filter_presets")
      .insert({
        workspace_id: workspaceId,
        user_id: user.id,
        name,
        search: state.filters.search || null,
        status: state.filters.status === "all" ? null : state.filters.status,
        type: state.filters.type === "all" ? null : state.filters.type,
        priority: state.filters.priority === "all" ? null : state.filters.priority,
      })
      .select(
        "id,workspace_id,user_id,name,search,status,type,priority,created_at"
      )
      .single();

    if (error) {
      setState((prev) => ({
        ...prev,
        presetsLoading: false,
        presetsError: error.message,
      }));
      return { error: error.message };
    }

    setState((prev) => ({
      ...prev,
      presets: [...prev.presets, data],
      presetsLoading: false,
    }));

    return { error: null };
  };

  const deletePreset = async (presetId: string) => {
    if (!user) return { error: "Sign in to manage filters." };

    setState((prev) => ({ ...prev, presetsLoading: true, presetsError: null }));
    const { error } = await supabase
      .from("issue_filter_presets")
      .delete()
      .eq("id", presetId);

    if (error) {
      setState((prev) => ({
        ...prev,
        presetsLoading: false,
        presetsError: error.message,
      }));
      return { error: error.message };
    }

    setState((prev) => ({
      ...prev,
      presets: prev.presets.filter((preset) => preset.id !== presetId),
      presetsLoading: false,
    }));

    return { error: null };
  };

  return {
    ...state,
    filteredIssues,
    setSearch,
    setStatus,
    setType,
    setPriority,
    createIssue,
    updateIssueStatus,
    updateIssueAssignee,
    updateIssueStatusRemote,
    createPreset,
    deletePreset,
  };
};
