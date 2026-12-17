import { useEffect, useState } from "react";
import { CHANNEL_OPTIONS, EMPTY_FORM, NOTIFICATION_VARIABLES, toFormValues } from "../utils/notificationMasters";

const label = "mb-1 block text-[12px] font-semibold text-[#101010]";
const field =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 outline-none " +
  "placeholder:text-slate-400 focus:border-[#0A6BFB] focus:ring-2 focus:ring-blue-100";

/**
 * Create / Edit Notification Master.
 *  open, initial (master object when editing, null when creating), onClose()
 *  onSubmit(form) : async; if it throws, the error message is shown inside the modal
 */
export default function NotificationMasterModal({ open, initial, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm(initial ? toFormValues(initial) : EMPTY_FORM);
    setError("");
    setSaving(false);
  }, [open, initial]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && !saving && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, saving, onClose]);

  if (!open) return null;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSubmit(form);
      onClose?.();
    } catch (err) {
      setError(err.message || "Could not save. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose?.()}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        className="flex max-h-[92dvh] w-full max-w-[420px] flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        <div className="border-b border-slate-100 px-5 py-4 text-[15px] font-semibold text-[#101010]">
          {initial ? "Edit Notification Master" : "Create Notification Master"}
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <div>
            <label htmlFor="nm-name" className={label}>Name</label>
            <input id="nm-name" value={form.name} onChange={set("name")} placeholder="Queue timeout alert" className={field} />
          </div>

          <div>
            <label htmlFor="nm-channel" className={label}>Channel</label>
            <select id="nm-channel" value={form.channel} onChange={set("channel")} className={field}>
              {CHANNEL_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="nm-subject" className={label}>Subject</label>
            <input id="nm-subject" value={form.subject} onChange={set("subject")} placeholder="Queue timeout" className={field} />
          </div>

          <div>
            <label htmlFor="nm-message" className={label}>Message Template</label>
            <textarea
              id="nm-message"
              rows={4}
              value={form.message}
              onChange={set("message")}
              placeholder={"Conversation #{{conversation_id}} timed out in {{queue_name}}."}
              className={`${field} resize-y`}
            />
            <p className="mt-1 text-[11px] leading-4 text-[#4E657F]">Variables: {NOTIFICATION_VARIABLES.join(", ")}</p>
          </div>

          <div>
            <label htmlFor="nm-recipients" className={label}>Recipients</label>
            <input
              id="nm-recipients"
              value={form.recipients}
              onChange={set("recipients")}
              placeholder="Optional comma-separated recipients. Blank uses visitor phone/email"
              className={field}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-[#101010]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="h-4 w-4 accent-[#0A6BFB]"
            />
            Active
          </label>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-9 rounded-lg bg-slate-100 px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-9 rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}