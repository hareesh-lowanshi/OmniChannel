import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Plus } from "lucide-react";

const initial = { name: "", phone: "", email: "" };

const inputClass =
  "h-7 w-full rounded-[3px] border border-slate-200 bg-white px-2.5 text-[11px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

/**
 * Modal to add a contact.
 *
 * Props:
 *  open      : boolean
 *  onClose   : () => void
 *  onSubmit  : async ({ name, phone, email }) => void   (the API call happens in the parent);
 *              if it throws, the error message is shown inside the modal and the modal stays open
 *  title     : Figma says "Add Call"; "Add Contact" is used here
 */
export default function AddContactModal({ open, onClose, onSubmit, title = "Add Contact" }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // reset the form and focus the first field when the modal opens
  useEffect(() => {
    if (!open) return;
    setForm(initial);
    setErrors({});
    setSubmitError("");
    setSaving(false);
    nameRef.current?.focus();
  }, [open]);

  // close on Esc
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: undefined }));
    setSubmitError("");
  };

  const validate = () => {
    const next = {};
    if (!form.phone.trim()) next.phone = "Number is required";
    else if (!/^\+?[0-9\s-]{7,15}$/.test(form.phone.trim())) next.phone = "Enter a valid number";
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    setSubmitError("");
    try {
      await onSubmit?.({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      });
      onClose?.();
    } catch (err) {
      setSubmitError(err?.message || "Could not add the contact. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      {/* Figma: width 287, radius 2.76, border 0.69 #E9ECEB, padding 12, gap 12.41 */}
      <form
        onSubmit={handleSubmit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-contact-title"
        className="flex w-[287px] max-w-[92vw] flex-col gap-[12.41px] rounded-[3px] border-[0.69px] border-[#E9ECEB] bg-white p-3 shadow-[0_8px_30px_rgba(15,23,42,0.18)]"
      >
        <h2 id="add-contact-title" className="text-[13px] font-semibold text-slate-900">
          {title}
        </h2>

        <div>
          <label htmlFor="ac-name" className="mb-1.5 block text-[11px] font-medium text-slate-800">
            Name
          </label>
          <input
            ref={nameRef}
            id="ac-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter Name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="ac-phone" className="mb-1.5 block text-[11px] font-medium text-slate-800">
            Add Number<span className="text-red-500">*</span>
          </label>
          <input
            id="ac-phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 999 999 9999"
            className={`${inputClass} ${errors.phone ? "border-red-400" : ""}`}
          />
          {errors.phone && <p className="mt-1 text-[10px] text-red-500">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="ac-email" className="mb-1.5 block text-[11px] font-medium text-slate-800">
            Add Email
          </label>
          <input
            id="ac-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter Email"
            className={`${inputClass} ${errors.email ? "border-red-400" : ""}`}
          />
          {errors.email && <p className="mt-1 text-[10px] text-red-500">{errors.email}</p>}
        </div>

        {submitError && (
          <p role="alert" className="text-[10px] text-red-500">
            {submitError}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-8 flex-1 rounded-[3px] border border-slate-200 bg-white text-[11px] font-medium text-slate-800 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[3px] bg-[#0A6BFB] text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Plus size={13} />
            {saving ? "Adding..." : "Add Contact"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}