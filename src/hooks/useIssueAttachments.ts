import { useEffect, useState } from "react";

import type { User } from "@supabase/supabase-js";

import { supabase } from "../lib/supabase";
import type { IssueAttachment } from "../types/workspace";

type AttachmentItem = IssueAttachment & {
  signedUrl: string | null;
};

type AttachmentsState = {
  attachments: AttachmentItem[];
  loading: boolean;
  error: string | null;
};

const bucketName = "issue-attachments";
const signedUrlTtl = 60 * 60;

const withSignedUrls = async (items: IssueAttachment[]) => {
  const withUrls = await Promise.all(
    items.map(async (item) => {
      const { data, error } = await supabase.storage
        .from(bucketName)
        .createSignedUrl(item.file_path, signedUrlTtl);
      return {
        ...item,
        signedUrl: error ? null : data?.signedUrl ?? null,
      };
    })
  );
  return withUrls;
};

export const useIssueAttachments = (issueId: string | null, user: User | null) => {
  const [state, setState] = useState<AttachmentsState>({
    attachments: [],
    loading: false,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    const loadAttachments = async () => {
      if (!issueId) {
        if (isMounted) {
          setState({ attachments: [], loading: false, error: null });
        }
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: null }));
      const { data, error } = await supabase
        .from("issue_attachments")
        .select(
          "id,issue_id,uploaded_by,file_name,file_path,mime_type,size,created_at"
        )
        .eq("issue_id", issueId)
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        setState((prev) => ({ ...prev, loading: false, error: error.message }));
        return;
      }

      const items = await withSignedUrls(data ?? []);
      if (!isMounted) return;

      setState({ attachments: items, loading: false, error: null });
    };

    loadAttachments();

    return () => {
      isMounted = false;
    };
  }, [issueId]);

  const uploadAttachment = async (file: File) => {
    if (!issueId || !user) return { error: "Sign in to upload." };

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const filePath = `${issueId}/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file);

    if (uploadError) {
      setState((prev) => ({ ...prev, loading: false, error: uploadError.message }));
      return { error: uploadError.message };
    }

    const { data, error } = await supabase
      .from("issue_attachments")
      .insert({
        issue_id: issueId,
        uploaded_by: user.id,
        file_name: file.name,
        file_path: filePath,
        mime_type: file.type || null,
        size: file.size,
      })
      .select(
        "id,issue_id,uploaded_by,file_name,file_path,mime_type,size,created_at"
      )
      .single();

    if (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
      return { error: error.message };
    }

    await supabase.from("issue_activity").insert({
      issue_id: issueId,
      user_id: user.id,
      action: "attachment_added",
      from_value: null,
      to_value: file.name,
    });

    const [withUrl] = await withSignedUrls([data]);

    setState((prev) => ({
      ...prev,
      attachments: [withUrl, ...prev.attachments],
      loading: false,
    }));

    return { error: null };
  };

  const deleteAttachment = async (attachmentId: string) => {
    if (!issueId || !user) return { error: "Sign in to delete." };

    const target = state.attachments.find((item) => item.id === attachmentId);
    if (!target) return { error: "Attachment not found." };

    setState((prev) => ({ ...prev, loading: true, error: null }));

    const { error: storageError } = await supabase.storage
      .from(bucketName)
      .remove([target.file_path]);

    if (storageError) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: storageError.message,
      }));
      return { error: storageError.message };
    }

    const { error: dbError } = await supabase
      .from("issue_attachments")
      .delete()
      .eq("id", attachmentId);

    if (dbError) {
      setState((prev) => ({ ...prev, loading: false, error: dbError.message }));
      return { error: dbError.message };
    }

    await supabase.from("issue_activity").insert({
      issue_id: issueId,
      user_id: user.id,
      action: "attachment_removed",
      from_value: target.file_name,
      to_value: null,
    });

    setState((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((item) => item.id !== attachmentId),
      loading: false,
    }));

    return { error: null };
  };

  return {
    ...state,
    uploadAttachment,
    deleteAttachment,
  };
};
