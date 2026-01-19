import { useEffect, useMemo, useState } from "react";

import { supabase } from "../lib/supabase";
import type { Issue, IssuePriority, IssueStatus, IssueType } from "../types/workspace";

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
};

export const useIssues = (workspaceId: string | null) => {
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
          "id,workspace_id,project_id,title,description,type,status,priority,severity,tags,reporter_id,assignee_id,created_at"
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

  const updateIssueStatus = (issueId: string, status: IssueStatus) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((issue) =>
        issue.id === issueId ? { ...issue, status } : issue
      ),
    }));
  };

  return {
    ...state,
    filteredIssues,
    setSearch,
    setStatus,
    setType,
    setPriority,
    updateIssueStatus,
  };
};
