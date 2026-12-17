import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Small confirmation dialog (used for Deactivate on the Users page).
 *
 *  message      : the question shown to the user
 *  confirmLabel : text of the red button (e.g. "Deactivate")
 *  onConfirm    : may be async; the buttons are disabled until it finishes (the page closes the dialog)
 *  onCancel     : Cancel / outside click / Esc
 */
export default function ConfirmDialog({ message, confirmLabel = "Confirm", onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && cancelRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy]);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm?.();
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel?.()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-describedby="confirm-message"
        className="w-[350px] max-w-full rounded-2xl bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.2)]"
      >
        <p id="confirm-message" className="text-[12px] leading-5 text-slate-700">
          {message}
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="h-9 rounded-lg bg-slate-100 px-4 text-[12px] font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className="h-9 rounded-lg bg-red-600 px-4 text-[12px] font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {busy ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}