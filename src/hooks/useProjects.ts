import { useEffect, useState } from "react";

import { supabase } from "../lib/supabase";
import type { Project } from "../types/workspace";

type ProjectsState = {
  projects: Project[];
  loading: boolean;
  error: string | null;
};

const initialState: ProjectsState = {
  projects: [],
  loading: false,
  error: null,
};

export const useProjects = (workspaceId: string | null) => {
  const [state, setState] = useState<ProjectsState>(initialState);

  useEffect(() => {
    let isMounted = true;

    const loadProjects = async () => {
      if (!workspaceId) {
        if (isMounted) {
          setState(initialState);
        }
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));
      const { data, error } = await supabase
        .from("projects")
        .select("id,workspace_id,name,description,is_archived,created_at")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: true });

      if (!isMounted) return;

      if (error) {
        setState((prev) => ({ ...prev, loading: false, error: error.message }));
        return;
      }

      setState((prev) => ({
        ...prev,
        projects: data ?? [],
        loading: false,
      }));
    };

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, [workspaceId]);

  const createProject = async (name: string, description?: string) => {
    if (!workspaceId) return { error: "Select a workspace first." };

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { data, error } = await supabase
      .from("projects")
      .insert({
        workspace_id: workspaceId,
        name,
        description: description || null,
      })
      .select("id,workspace_id,name,description,is_archived,created_at")
      .single();

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    setState((prev) => ({
      ...prev,
      projects: [...prev.projects, data],
      loading: false,
    }));

    return { error: null };
  };

  const toggleArchive = async (projectId: string, isArchived: boolean) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    const { error } = await supabase
      .from("projects")
      .update({ is_archived: isArchived })
      .eq("id", projectId);

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((project) =>
        project.id === projectId
          ? { ...project, is_archived: isArchived }
          : project
      ),
      loading: false,
    }));

    return { error: null };
  };

  return {
    ...state,
    createProject,
    toggleArchive,
  };
};
