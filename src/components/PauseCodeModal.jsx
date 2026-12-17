import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

const empty = { name: "", code: "", description: "", color: "#232323", status: "active" };

const labelClass = "mb-1.5 block text-[13px] font-semibold text-slate-800";
const fieldClass =
  "w-full rounded-lg border border-[#D4D7E3] bg-white px-3.5 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

/**
 * Modal to create or edit a pause code.
 *
 *  open     : boolean
 *  onClose  : Cancel / outside click / Esc
 *  onSubmit({ name, code, description, color, status }) : may be async; if it throws,
 *             the error message is shown inside the modal and the modal stays open
 *  initial  : existing pause code to edit (omit for "Create" mode)
 */
export default function PauseCodeModal({ open, onClose, onSubmit, initial }) {
  const isEdit = !!initial;
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setForm(initial ? { ...empty, ...initial } : empty);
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!/^#[0-9a-fA-F]{6}$/.test(form.color)) errs.color = "Enter a valid hex colour (e.g. #232323)";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setSubmitError("");
    try {
      await onSubmit?.({
        name: form.name.trim(),
        code: form.code.trim() || form.name.trim(),
        description: form.description.trim(),
        color: form.color,
        status: form.status,
      });
      onClose?.();
    } catch (err) {
      setSubmitError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        role="dialog"
        aria-modal="true"
        className="max-h-[92vh] w-[380px] max-w-full overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.2)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          {isEdit ? "Edit Pause Code" : "Create Pause Code"}
        </h2>

        <div className="mt-4">
          <label htmlFor="pause-name" className={labelClass}>Name</label>
          <input
            id="pause-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Away"
            className={`${fieldClass} h-11 ${errors.name ? "border-red-400" : ""}`}
          />
          {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>}
        </div>

        <div className="mt-4">
          <label htmlFor="pause-code" className={labelClass}>Code</label>
          <input
            id="pause-code"
            name="code"
            value={form.code}
            onChange={handleChange}
            placeholder="Short label shown on the card"
            className={`${fieldClass} h-11`}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="pause-description" className={labelClass}>Description</label>
          <textarea
            id="pause-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Default away status"
            className={`${fieldClass} min-h-[80px] resize-none py-2.5`}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pause-color" className={labelClass}>Color</label>
            <div className={`flex h-11 items-center gap-2 rounded-lg border bg-white px-2 ${errors.color ? "border-red-400" : "border-[#D4D7E3]"}`}>
              <input
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(form.color) ? form.color : "#232323"}
                onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                aria-label="Pick colour"
                className="h-7 w-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <input
                id="pause-color"
                name="color"
                value={form.color}
                onChange={handleChange}
                className="min-w-0 flex-1 bg-transparent text-[13px] text-slate-800 outline-none"
              />
            </div>
            {errors.color && <p className="mt-1 text-[11px] text-red-500">{errors.color}</p>}
          </div>

          <div>
            <label htmlFor="pause-status" className={labelClass}>Status</label>
            <div className="relative">
              <select
                id="pause-status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className={`${fieldClass} h-11 appearance-none pr-9 capitalize`}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        </div>

        {submitError && (
          <p role="alert" className="mt-4 text-[12px] text-red-500">
            {submitError}
          </p>
        )}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 rounded-lg border border-slate-200 bg-white text-[13px] font-semibold text-slate-800 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-11 flex-1 rounded-lg bg-[#0A6BFB] text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}