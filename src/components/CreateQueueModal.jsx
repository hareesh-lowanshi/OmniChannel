import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

import { DROP_ACTION_OPTIONS, STRATEGY_OPTIONS, toCode } from "../utils/queues";

const empty = {
  name: "",
  code: "",
  routing: STRATEGY_OPTIONS[0],
  isActive: true,
  level: 0,
  dropTimeSeconds: 30,
  dropAction: DROP_ACTION_OPTIONS[0].value,
};

const labelClass = "mb-1.5 block text-[13px] font-semibold text-slate-800";
const fieldClass =
  "h-10 w-full appearance-none rounded-lg border border-[#D4D7E3] bg-white px-3.5 text-[13px] text-slate-800 md:h-11 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

const asOption = (o) => (typeof o === "string" ? { value: o, label: o } : o);

/**
 * Modal to create or edit a queue.
 *
 *  open     : boolean
 *  onClose  : Cancel / outside click / Esc
 *  onSubmit({ name, code, routing, isActive, level, dropTimeSeconds, dropAction }) : may be async;
 *             if it throws, the error message is shown inside the modal and the modal stays open
 *  initial  : existing queue to edit (omit for "Create" mode)
 */
export default function CreateQueueModal({ open, onClose, onSubmit, initial }) {
  const isEdit = !!initial;
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setForm(
      initial
        ? {
            name: initial.name,
            code: initial.code,
            routing: initial.routing,
            isActive: initial.isActive,
            level: initial.level,
            dropTimeSeconds: initial.dropTimeSeconds,
            dropAction: initial.dropAction,
          }
        : empty
    );
    setErrors({});
    setSubmitError("");
    setSaving(false);
  }, [open, initial]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Queue name is required";
    if (form.level === "" || Number(form.level) < 0) errs.level = "Enter a valid level";
    if (form.dropTimeSeconds === "" || Number(form.dropTimeSeconds) < 0) {
      errs.dropTimeSeconds = "Enter a valid drop time";
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setSubmitError("");
    try {
      await onSubmit?.({
        name: form.name.trim(),
        code: form.code.trim() ? toCode(form.code) : toCode(form.name),
        routing: form.routing,
        isActive: form.isActive,
        level: Number(form.level),
        dropTimeSeconds: Number(form.dropTimeSeconds),
        dropAction: form.dropAction,
      });
      onClose?.();
    } catch (err) {
      setSubmitError(err?.message || "Could not save the queue. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const select = (id, name, options) => {
    const list = options.map(asOption);
    // keep a value that is not in the list (e.g. set by the backend) selectable
    if (form[name] && !list.some((o) => o.value === form[name])) {
      list.push({ value: form[name], label: form[name] });
    }
    return (
      <div className="relative">
        <select id={id} name={name} value={form[name]} onChange={handleChange} className={`${fieldClass} pr-9`}>
          {list.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
      </div>
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-3 md:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        role="dialog"
        aria-modal="true"
        className="flex max-h-[92dvh] w-[380px] max-w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_rgba(15,23,42,0.2)]"
      >
        {/* scrollable fields (the buttons below stay visible) */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3 pt-4 md:px-5 md:pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <h2 className="text-lg font-semibold text-slate-900">{isEdit ? "Edit Queue" : "Create Queue"}</h2>

          <div className="mt-3 md:mt-4">
            <label htmlFor="queue-name" className={labelClass}>Name</label>
            <input
              id="queue-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Sales Queue"
              className={`${fieldClass} ${errors.name ? "border-red-400" : ""}`}
            />
            {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>}
          </div>

          <div className="mt-3 md:mt-4">
            <label htmlFor="queue-code" className={labelClass}>Code</label>
            <input
              id="queue-code"
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder={form.name.trim() ? toCode(form.name) : "SALES"}
              className={`${fieldClass} uppercase`}
            />
            <p className="mt-1 text-[11px] text-slate-400">Leave empty to generate it from the name</p>
          </div>

          <div className="mt-3 md:mt-4">
            <label htmlFor="queue-routing" className={labelClass}>Strategy</label>
            {select("queue-routing", "routing", STRATEGY_OPTIONS)}
          </div>

          <label className="mt-3 flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-slate-800 md:mt-4">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#0A6BFB]"
            />
            Active
          </label>

          <div className="mt-3 grid grid-cols-2 gap-3 md:mt-4">
            <div className="min-w-0">
              <label htmlFor="queue-level" className={labelClass}>Queue Level</label>
              <input
                id="queue-level"
                name="level"
                type="number"
                min="0"
                value={form.level}
                onChange={handleChange}
                className={`${fieldClass} ${errors.level ? "border-red-400" : ""}`}
              />
              {errors.level && <p className="mt-1 text-[11px] text-red-500">{errors.level}</p>}
            </div>
            <div className="min-w-0">
              <label htmlFor="queue-drop-time" className={labelClass}>Queue Drop Time (sec)</label>
              <input
                id="queue-drop-time"
                name="dropTimeSeconds"
                type="number"
                min="0"
                value={form.dropTimeSeconds}
                onChange={handleChange}
                className={`${fieldClass} ${errors.dropTimeSeconds ? "border-red-400" : ""}`}
              />
              {errors.dropTimeSeconds && <p className="mt-1 text-[11px] text-red-500">{errors.dropTimeSeconds}</p>}
            </div>
          </div>

          <div className="mt-3 md:mt-4">
            <label htmlFor="queue-drop-action" className={labelClass}>Drop Action</label>
            {select("queue-drop-action", "dropAction", DROP_ACTION_OPTIONS)}
          </div>

          {submitError && (
            <p role="alert" className="mt-3 text-[12px] text-red-500 md:mt-4">
              {submitError}
            </p>
          )}
        </div>

        {/* fixed footer buttons */}
        <div className="flex shrink-0 gap-3 border-t border-slate-100 px-4 py-3 md:px-5 md:py-4">
          <button type="button" onClick={onClose} className="h-10 flex-1 rounded-lg border border-slate-200 bg-white text-[13px] font-semibold text-slate-800 hover:bg-slate-50 md:h-11">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="h-10 flex-1 rounded-lg bg-[#0A6BFB] text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60 md:h-11">
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Queue"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}