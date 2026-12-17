import { useState } from "react";
import { MessageSquare, X } from "lucide-react";

const labelClass = "mb-1 block text-[11px] font-medium text-slate-700";
const fieldClass =
  "w-full rounded-lg border border-[#D4D7E3] bg-white px-3 text-[12px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

/**
 * Wrap-up panel for one call.
 *  call                           : the selected call row
 *  dispositions                   : [{ id, name }]
 *  onSave({ disposition, notes }) : if it throws, the message is shown in the panel
 *  onSendTemplate(call)           : optional
 *  onClose                        : X / Cancel
 * Render it with key={call.id} so the fields reset when another row is selected.
 */
export default function CallWrapUp({ call, dispositions = [], onSave, onSendTemplate, onClose }) {
  const [disposition, setDisposition] = useState(call.disposition ?? "");
  const [notes, setNotes] = useState(call.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      await onSave?.({ disposition, notes: notes.trim() });
    } catch (err) {
      setError(err?.message || "Could not save the wrap-up. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside className="max-h-[85dvh] w-full overflow-y-auto rounded-t-xl border border-slate-200 bg-white p-4 shadow-[0_-4px_16px_rgba(15,23,42,0.12)] lg:max-h-none lg:overflow-visible lg:rounded-xl lg:shadow-[0_1px_6px_rgba(15,23,42,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[14px] font-semibold leading-[150%] text-[#1F2937]">Wrap-up</h2>
          <p className="truncate text-[11px] font-normal leading-[150%] text-[#4B5563]">
            {call.name || "Unknown"} — {call.number}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close wrap-up"
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={14} />
        </button>
      </div>

      <div className="mt-3">
        <label htmlFor="wrap-disposition" className={labelClass}>Disposition</label>
        <select
          id="wrap-disposition"
          value={disposition}
          onChange={(e) => setDisposition(e.target.value)}
          className={`${fieldClass} h-9`}
        >
          <option value="">No disposition</option>
          {dispositions.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      <div className="mt-3">
        <label htmlFor="wrap-notes" className={labelClass}>Notes</label>
        <textarea
          id="wrap-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="What happened on this call?"
          className={`${fieldClass} resize-y py-2`}
        />
      </div>

      <button
        type="button"
        onClick={() => onSendTemplate?.(call)}
        className="mt-3 inline-flex h-8 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-slate-800 hover:bg-slate-50"
      >
        <MessageSquare size={12} /> Send WhatsApp template
      </button>

      {error && <p role="alert" className="mt-3 text-xs text-red-500">{error}</p>}

      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-800 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="h-8 rounded-lg bg-[#0A6BFB] px-4 text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </aside>
  );
}