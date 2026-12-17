import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

const levels = ["beginner", "intermediate", "advanced"];
const defaultCategories = ["Customer Service", "Marketing", "Analytics", "Content Creation", "Development"];

const empty = { name: "", category: "", level: "beginner", description: "", tags: "" };

const labelClass = "mb-1.5 block text-[13px] font-semibold text-slate-800";
const fieldClass =
  "w-full rounded-lg border border-[#D4D7E3] bg-white px-3.5 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

/**
 * "Create New Workflow" modal.
 *
 *  open       : boolean
 *  onClose    : Cancel / bahar click / Esc
 *  onSubmit({ name, category, level, description, tags[] }) : "Create Workflow" par chalta hai
 *  categories : string[]  (optional)
 */
export default function CreateWorkflowModal({ open, onClose, onSubmit, categories = defaultCategories }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setForm(empty);
    setErrors({});
    setSaving(false);
  }, [open]);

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
    if (!form.name.trim()) errs.name = "Workflow name is required";
    if (!form.category) errs.category = "Select a category";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      // TODO(API): POST /workflows
      await onSubmit?.({
        name: form.name.trim(),
        category: form.category,
        level: form.level,
        description: form.description.trim(),
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      onClose?.();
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
        className="max-h-[92vh] w-[400px] max-w-full overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.2)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <h2 className="text-lg font-semibold text-slate-900">Create New Workflow</h2>

        <div className="mt-4">
          <label htmlFor="workflow-name" className={labelClass}>Workflow Name</label>
          <input
            id="workflow-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Customer Support Bot"
            className={`${fieldClass} h-11 ${errors.name ? "border-red-400" : ""}`}
          />
          {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="workflow-category" className={labelClass}>Category</label>
            <div className="relative">
              <select
                id="workflow-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className={`${fieldClass} h-11 appearance-none pr-9 ${errors.category ? "border-red-400" : ""}`}
              >
                <option value="" disabled>Select</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
            {errors.category && <p className="mt-1 text-[11px] text-red-500">{errors.category}</p>}
          </div>

          <div>
            <label htmlFor="workflow-level" className={labelClass}>Level</label>
            <div className="relative">
              <select
                id="workflow-level"
                name="level"
                value={form.level}
                onChange={handleChange}
                className={`${fieldClass} h-11 appearance-none pr-9 capitalize`}
              >
                {levels.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="workflow-description" className={labelClass}>Description</label>
          <textarea
            id="workflow-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="What does this workflow do?"
            className={`${fieldClass} min-h-[88px] resize-none py-2.5`}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="workflow-tags" className={labelClass}>Tags</label>
          <input
            id="workflow-tags"
            name="tags"
            value={form.tags}
            onChange={handleChange}
            placeholder="AI Chat, Support, Automation"
            className={`${fieldClass} h-11`}
          />
          <p className="mt-1 text-[11px] text-slate-400">Comma se alag karke likho</p>
        </div>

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
            {saving ? "Creating..." : "Create Workflow"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}