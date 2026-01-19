import { createPortal } from "react-dom";

type ConfirmModalProps = {
  isOpen: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export const ConfirmModal = ({
  isOpen,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: ConfirmModalProps) => {
  if (!isOpen) return null;
  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative w-full max-w-md rounded-3xl border border-fog-200 bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
        {description && (
          <p className="mt-2 text-sm text-ink-700">{description}</p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="rounded-full border border-ink-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ink-900"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            className="rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
