import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

const empty = {
  name: "",
  category: "",
  type: "HTML",
  status: "active",
  subject: "",
  htmlBody: "",
  textBody: "",
  fromName: "",
  fromEmail: "",
  replyTo: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const labelClass = "mb-1.5 block text-[13px] font-semibold text-slate-800";
const fieldClass =
  "w-full rounded-lg border border-[#D4D7E3] bg-white px-3.5 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";
const areaClass = `${fieldClass} resize-y py-2.5 font-mono text-[12px] leading-5`;

// Counts distinct merge parameters like {{1}}, {{2}} across given text snippets
const countParams = (...texts) =>
  new Set(
    texts.flatMap((s) => [...String(s ?? "").matchAll(/\{\{\s*(\d+)\s*\}\}/g)].map((m) => m[1]))
  ).size;

const toForm = (t) =>
  Object.keys(empty).reduce((acc, k) => {
    acc[k] = t?.[k] ?? empty[k];
    return acc;
  }, {});

/**
 * Modal component to edit an email template.
 */
export default function EmailTemplateModal({ open, onClose, onSubmit, initial }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const next = toForm(initial);
    next.type = String(next.type || "HTML").toUpperCase();
    setForm(next);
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

  const isHtml = form.type === "HTML";
  const params = countParams(form.subject, form.htmlBody, form.textBody);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.subject.trim()) errs.subject = "Subject is required";
    if (form.fromEmail.trim() && !EMAIL_RE.test(form.fromEmail.trim())) errs.fromEmail = "Enter a valid email";
    if (form.replyTo.trim() && !EMAIL_RE.test(form.replyTo.trim())) errs.replyTo = "Enter a valid email";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setSubmitError("");
    try {
      await onSubmit?.({
        ...form,
        name: form.name.trim(),
        category: form.category.trim(),
        subject: form.subject.trim(),
        htmlBody: isHtml ? form.htmlBody : "",
        textBody: form.textBody,
        fromName: form.fromName.trim(),
        fromEmail: form.fromEmail.trim(),
        replyTo: form.replyTo.trim(),
        params,
      });
      onClose?.();
    } catch (err) {
      setSubmitError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const err = (key) => errors[key] && <p className="mt-1 text-[11px] text-red-500">{errors[key]}</p>;
  const bad = (key) => (errors[key] ? "border-red-400" : "");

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
        className="max-h-[92vh] w-[460px] max-w-full overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.2)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <h2 className="text-lg font-semibold text-slate-900">Edit Template</h2>

        <div className="mt-4">
          <label htmlFor="tpl-name" className={labelClass}>Name</label>
          <input
            id="tpl-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Welcome Mail"
            className={`${fieldClass} h-11 ${bad("name")}`}
          />
          {err("name")}
        </div>

        <div className="mt-4">
          <label htmlFor="tpl-category" className={labelClass}>Category</label>
          <input
            id="tpl-category"
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="Category"
            className={`${fieldClass} h-11`}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="tpl-type" className={labelClass}>Type</label>
            <div className="relative">
              <select
                id="tpl-type"
                name="type"
                value={form.type}
                onChange={handleChange}
                className={`${fieldClass} h-11 appearance-none pr-9`}
              >
                <option value="HTML">HTML</option>
                <option value="TEXT">Text</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          <div>
            <label htmlFor="tpl-status" className={labelClass}>Status</label>
            <div className="relative">
              <select
                id="tpl-status"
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

        <div className="mt-4">
          <label htmlFor="tpl-subject" className={labelClass}>Subject</label>
          <input
            id="tpl-subject"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            placeholder="e.g. Your order {{1}} has shipped"
            className={`${fieldClass} h-11 ${bad("subject")}`}
          />
          {err("subject")}
        </div>

        {isHtml && (
          <div className="mt-4">
            <label htmlFor="tpl-html" className={labelClass}>HTML body</label>
            <textarea
              id="tpl-html"
              name="htmlBody"
              value={form.htmlBody}
              onChange={handleChange}
              placeholder="<p>Hi {{1}},</p>"
              className={`${areaClass} min-h-[110px]`}
            />
          </div>
        )}

        <div className="mt-4">
          <label htmlFor="tpl-text" className={labelClass}>
            {isHtml ? "Plain-text alternative" : "Text body"}
          </label>
          <textarea
            id="tpl-text"
            name="textBody"
            value={form.textBody}
            onChange={handleChange}
            placeholder="Hi {{1}},"
            className={`${areaClass} ${isHtml ? "min-h-[80px]" : "min-h-[110px]"}`}
          />
          {isHtml && (
            <p className="mt-1 text-[11px] leading-4 text-slate-500">
              Clients that refuse HTML fall back to this. Generated from HTML if left blank.
            </p>
          )}
        </div>

        <div className="mt-4">
          <label htmlFor="tpl-from-name" className={labelClass}>From Name</label>
          <input
            id="tpl-from-name"
            name="fromName"
            value={form.fromName}
            onChange={handleChange}
            placeholder="Falls back to channel default"
            className={`${fieldClass} h-11`}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="tpl-from-email" className={labelClass}>From Email</label>
          <input
            id="tpl-from-email"
            name="fromEmail"
            type="email"
            value={form.fromEmail}
            onChange={handleChange}
            placeholder="Falls back to channel default"
            className={`${fieldClass} h-11 ${bad("fromEmail")}`}
          />
          {err("fromEmail")}
        </div>

        <div className="mt-4">
          <label htmlFor="tpl-reply-to" className={labelClass}>Reply-To</label>
          <input
            id="tpl-reply-to"
            name="replyTo"
            type="email"
            value={form.replyTo}
            onChange={handleChange}
            placeholder="Optional"
            className={`${fieldClass} h-11 ${bad("replyTo")}`}
          />
          {err("replyTo")}
        </div>

        <p className="mt-4 text-[12px] text-slate-500">
          {params} merge parameter{params === 1 ? "" : "s"} detected
        </p>

        {submitError && (
          <p role="alert" className="mt-3 text-[12px] text-red-500">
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
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}