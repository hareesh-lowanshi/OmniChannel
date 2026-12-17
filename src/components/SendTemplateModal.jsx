import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

/**
 * "Send WhatsApp Template" dialog for one call.
 *  call          : the selected call row (name / number are shown)
 *  templates     : [{ id, name, language }]
 *  status        : "idle" | "loading" | "ready" | "failed"  (state of the template list)
 *  error         : message when the list failed to load,  onRetry : reload the list
 *  onSend(template) : if it throws, the message is shown in the dialog
 *  onClose       : Cancel / X / Esc / click outside
 */
export default function SendTemplateModal({ call, templates = [], status, error, onRetry, onSend, onClose }) {
  const [templateId, setTemplateId] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const selectRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !sending && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sending, onClose]);

  useEffect(() => {
    if (status === "ready") selectRef.current?.focus();
  }, [status]);

  const handleSend = async () => {
    const template = templates.find((t) => String(t.id) === String(templateId));
    if (!template) return;

    setSendError("");
    setSending(true);
    try {
      await onSend(template);
    } catch (err) {
      setSendError(err?.message || "Could not send the template. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !sending) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="send-template-title"
        className="w-full max-w-[420px] rounded-2xl bg-white shadow-[0_12px_40px_rgba(15,23,42,0.25)]"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 id="send-template-title" className="text-[15px] font-semibold text-slate-900">
            Send WhatsApp Template
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            aria-label="Close"
            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-2 px-5 py-4 text-[14px] text-slate-800">
          <p><span className="font-semibold text-slate-900">Name:</span> {call.name || "—"}</p>
          <p><span className="font-semibold text-slate-900">Mobile:</span> {call.number || "—"}</p>

          <div className="pt-1">
            <label htmlFor="send-template-select" className="mb-1.5 block text-[12px] text-slate-700">
              Template
            </label>
            <select
              id="send-template-select"
              ref={selectRef}
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              disabled={status !== "ready" || sending}
              className="h-10 w-full rounded-lg border border-[#D4D7E3] bg-white px-3 text-[13px] text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value="">{status === "loading" || status === "idle" ? "Loading templates..." : "Select template"}</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                  {t.language ? ` (${t.language})` : ""}
                </option>
              ))}
            </select>

            {status === "ready" && templates.length === 0 && (
              <p className="mt-2 text-[12px] text-slate-500">No approved templates found.</p>
            )}
            {status === "failed" && (
              <p role="alert" className="mt-2 text-[12px] text-red-500">
                {error || "Could not load templates."}{" "}
                <button type="button" onClick={onRetry} className="font-semibold hover:underline">
                  Retry
                </button>
              </p>
            )}
          </div>

          {sendError && <p role="alert" className="text-[12px] text-red-500">{sendError}</p>}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="h-9 rounded-lg border border-slate-200 bg-white px-5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!templateId || sending}
            className="h-9 rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}