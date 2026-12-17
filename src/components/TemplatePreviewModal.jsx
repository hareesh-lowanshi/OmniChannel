import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCheck, X } from "lucide-react";

/**
 * "Template Preview" modal: WhatsApp-style phone preview of a template.
 *
 *  open      : boolean
 *  template  : { label, header, body, footer }
 *  onClose   : Cancel / X / outside click / Esc
 *  onSend(template) : "Send Template" click (the modal closes after it finishes)
 */
export default function TemplatePreviewModal({ open, template, onClose, onSend }) {
  const [sending, setSending] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) setSending(false);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open || !template) return null;

  const handleSend = async () => {
    setSending(true);
    try {
      await onSend?.(template);
      onClose?.();
    } finally {
      setSending(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-3 xl:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[92dvh] w-[360px] max-w-full overflow-y-auto rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgba(15,23,42,0.2)] [scrollbar-width:none] xl:p-5 [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 xl:text-lg">Template Preview</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-6 w-12 items-center justify-center rounded-full bg-[#0A6BFB] text-white hover:bg-blue-700"
          >
            <X size={13} strokeWidth={3} />
          </button>
        </div>

        {/* Phone mockup */}
        <div className="mx-auto mt-4 w-[280px] max-w-full overflow-hidden rounded-[28px] border-[7px] border-[#141B2D] bg-[#E5DDD5]">
          <div className="flex items-center gap-2.5 bg-[#0B5A4E] px-3 py-2.5 text-white">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-[11px] font-bold">
              WA
            </span>
            <div className="leading-tight">
              <p className="text-[12px] font-semibold">WhatsApp Preview</p>
              <p className="text-[11px] opacity-80">Business message</p>
            </div>
          </div>

          <div className="min-h-[300px] px-3 py-3">
            <div className="max-w-[94%] rounded-lg bg-[#DCF8C6] px-3 py-2 shadow-[0_1px_1px_rgba(0,0,0,0.08)]">
              <p className="text-[10px] text-slate-500">{template.label}</p>
{template.headerType === "image" && template.mediaUrl && (
  <img src={template.mediaUrl} alt="" className="mt-1 w-full rounded-md" />
)}
              {template.header && (
                <p className="mt-1 whitespace-pre-wrap break-words text-[12px] font-semibold text-slate-900">
                  {template.header}
                </p>
              )}
              <p className="mt-1 whitespace-pre-wrap break-words text-[12px] leading-[1.45] text-slate-900">
                {template.body}
              </p>
              {template.footer && (
                <p className="mt-1.5 whitespace-pre-wrap break-words text-[10px] text-slate-500">{template.footer}</p>
              )}

              <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                Now <CheckCheck size={13} className="text-slate-500" />
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-semibold text-white hover:bg-blue-700"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={sending}
            className="h-10 rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send Template"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}