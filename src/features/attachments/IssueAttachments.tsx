import { useRef } from "react";

type AttachmentItem = {
  id: string;
  file_name: string;
  mime_type: string | null;
  size: number | null;
  signedUrl: string | null;
};

type IssueAttachmentsProps = {
  items: AttachmentItem[];
  isLoading: boolean;
  canUpload: boolean;
  onUpload: (file: File) => void;
  onDelete: (attachmentId: string) => void;
};

const formatSize = (value: number | null) => {
  if (!value) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(value) / Math.log(1024)),
    units.length - 1
  );
  const normalized = value / Math.pow(1024, index);
  return `${normalized.toFixed(1)} ${units[index]}`;
};

export const IssueAttachments = ({
  items,
  isLoading,
  canUpload,
  onUpload,
  onDelete,
}: IssueAttachmentsProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="rounded-3xl border border-fog-200 bg-white/80 p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-ink-900">Attachments</h3>
        <button
          className="rounded-full border border-ink-900 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-ink-900 disabled:opacity-60"
          onClick={() => inputRef.current?.click()}
          disabled={!canUpload || isLoading}
        >
          Upload
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          onUpload(file);
          event.currentTarget.value = "";
        }}
      />
      <div className="mt-4 space-y-3 text-sm text-ink-700">
        {isLoading && <p className="text-xs text-ink-600">Loading files...</p>}
        {!isLoading && items.length === 0 && (
          <p className="text-xs text-ink-600">No attachments yet.</p>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fog-200 bg-white px-4 py-3"
          >
            <div>
              <p className="text-sm font-semibold text-ink-900">{item.file_name}</p>
              <p className="text-xs text-ink-600">
                {item.mime_type ?? "file"} • {formatSize(item.size)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {item.signedUrl ? (
                <a
                  className="rounded-full border border-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink-900"
                  href={item.signedUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Download
                </a>
              ) : (
                <span className="text-xs text-ink-600">Link unavailable</span>
              )}
              <button
                className="rounded-full border border-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink-900"
                onClick={() => onDelete(item.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
