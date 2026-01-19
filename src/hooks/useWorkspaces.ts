import { useEffect, useMemo, useState } from "react";

import type { User } from "@supabase/supabase-js";

import { supabase } from "../lib/supabase";
import type { Workspace, WorkspaceMember } from "../types/workspace";

type WorkspaceState = {
  workspaces: Workspace[];
  members: WorkspaceMember[];
  activeWorkspaceId: string | null;
  loading: boolean;
  membersLoading: boolean;
  error: string | null;
};

const initialState: WorkspaceState = {
  workspaces: [],
  members: [],
  activeWorkspaceId: null,
  loading: false,
  membersLoading: false,
  error: null,
};

const slugify = (value: string) => {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return slug || `workspace-${Date.now()}`;
};

export const useWorkspaces = (user: User | null) => {
  const [state, setState] = useState<WorkspaceState>(initialState);

  const activeWorkspace = useMemo(
    () => state.workspaces.find((item) => item.id === state.activeWorkspaceId) ?? null,
    [state.activeWorkspaceId, state.workspaces]
  );

  useEffect(() => {
    let isMounted = true;

    const loadWorkspaces = async () => {
      if (!user) {
        if (isMounted) {
          setState(initialState);
        }
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));
      const { data, error } = await supabase
        .from("workspaces")
        .select("id,name,slug,created_at")
        .order("created_at", { ascending: true });

      if (!isMounted) return;

      if (error) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error.message,
        }));
        return;
      }

      const nextWorkspaces = data ?? [];
      setState((prev) => ({
        ...prev,
        workspaces: nextWorkspaces,
        activeWorkspaceId:
          prev.activeWorkspaceId ?? nextWorkspaces[0]?.id ?? null,
        loading: false,
      }));
    };

    loadWorkspaces();

    return () => {
      isMounted = false;
    };
  }, [user]);

  useEffect(() => {
    let isMounted = true;

    const loadMembers = async () => {
      if (!user || !state.activeWorkspaceId) {
        if (isMounted) {
          setState((prev) => ({ ...prev, members: [] }));
        }
        return;
      }

      setState((prev) => ({ ...prev, membersLoading: true }));
      const { data, error } = await supabase
        .from("workspace_members")
        .select("user_id,user_email,role,created_at")
        .eq("workspace_id", state.activeWorkspaceId)
        .order("created_at", { ascending: true });

      if (!isMounted) return;

      if (error) {
        setState((prev) => ({
          ...prev,
          membersLoading: false,
          error: error.message,
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        members: data ?? [],
        membersLoading: false,
      }));
    };

    loadMembers();

    return () => {
      isMounted = false;
    };
  }, [user, state.activeWorkspaceId]);

  const selectWorkspace = (workspaceId: string) => {
    setState((prev) => ({ ...prev, activeWorkspaceId: workspaceId }));
  };

  const deleteWorkspace = async (workspaceId: string) => {
    if (!user) return { error: "You must be signed in." };

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { error } = await supabase
      .from("workspaces")
      .delete()
      .eq("id", workspaceId);

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    setState((prev) => {
      const remaining = prev.workspaces.filter((item) => item.id !== workspaceId);
      return {
        ...prev,
        workspaces: remaining,
        activeWorkspaceId:
          prev.activeWorkspaceId === workspaceId
            ? remaining[0]?.id ?? null
            : prev.activeWorkspaceId,
        loading: false,
      };
    });

    return { error: null };
  };

  const createWorkspace = async (name: string) => {
    if (!user) {
      setState((prev) => ({
        ...prev,
        error: "You must be signed in to create a workspace.",
      }));
      return { error: "You must be signed in to create a workspace." };
    }
    const slug = slugify(name);
    setState((prev) => ({ ...prev, loading: true, error: null }));

    const { data, error } = await supabase
      .from("workspaces")
      .insert({
        name,
        slug,
      })
      .select("id,name,slug,created_at")
      .single();

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    const { error: memberError } = await supabase
      .from("workspace_members")
      .insert({
        workspace_id: data.id,
        user_id: user.id,
        role: "owner",
      });

    if (memberError) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: memberError.message,
      }));
      return { error: memberError.message };
    }

    setState((prev) => ({
      ...prev,
      workspaces: [...prev.workspaces, data],
      activeWorkspaceId: data.id,
      loading: false,
    }));

    return { error: null };
  };

  return {
    ...state,
    activeWorkspace,
    selectWorkspace,
    createWorkspace,
    deleteWorkspace,
  };
};
