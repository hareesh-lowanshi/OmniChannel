import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Plus, Trash2 } from "lucide-react";

import TemplatePhone from "./TemplatePhone";
import { applyExamples, getVariables, parseExamples } from "../utils/waTemplates";

const MAX_BUTTONS = 3;
const BODY_LIMIT = 1024;
const HEADER_LIMIT = 60;
const FOOTER_LIMIT = 60;

const CATEGORIES = [
  ["UTILITY", "Utility"],
  ["MARKETING", "Marketing"],
  ["AUTHENTICATION", "Authentication"],
];
const PARAMETER_FORMATS = [
  ["POSITIONAL", "Positional"],
  ["NAMED", "Named"],
];
const HEADER_TYPES = [
  ["NONE", "None"],
  ["TEXT", "Text"],
  ["IMAGE", "Image"],
  ["VIDEO", "Video"],
  ["DOCUMENT", "Document"],
];
const BUTTON_TYPES = [
  ["QUICK_REPLY", "Quick reply"],
  ["URL", "Visit website"],
  ["PHONE_NUMBER", "Call phone"],
];

// File types allowed for each media header
const MEDIA_ACCEPT = {
  IMAGE: "image/png,image/jpeg",
  VIDEO: "video/mp4",
  DOCUMENT: "application/pdf",
};

// Written as strings because "{{1}}" inside JSX text would be read as a JS expression
const BODY_PLACEHOLDER = "Hello {{1}}, your order {{2}} is ready.";
const EXAMPLES_HINT = "Comma separated examples for {{1}}, {{2}}, etc.";

const emptyForm = {
  name: "",
  language: "en_US",
  category: "UTILITY",
  parameterFormat: "POSITIONAL",
  headerType: "NONE",
  headerText: "",
  body: "",
  examples: "",
  footer: "",
};

const labelClass = "mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-600";
const fieldBase =
  "w-full rounded-lg border bg-white px-3 text-[13px] text-slate-800 placeholder:text-slate-400 " +
  "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";
const fieldClass = (invalid) => `${fieldBase} ${invalid ? "border-red-400" : "border-[#D4D7E3]"}`;
const scrollHidden = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

// Form button -> the shape the API expects
function toApiButton(b) {
  const text = b.text.trim();
  const value = b.value.trim();
  if (b.type === "URL") return { type: "URL", text, url: value };
  if (b.type === "PHONE_NUMBER") return { type: "PHONE_NUMBER", text, phone_number: value };
  return { type: "QUICK_REPLY", text };
}

// Returns an object of error messages (empty object = the form is valid)
function validate(form, buttons, headerFile) {
  const errs = {};
  const name = form.name.trim();
  const body = form.body.trim();
  const vars = getVariables(body);
  const examples = parseExamples(form.examples);

  if (!name) errs.name = "Template name is required";
  else if (!/^[a-z0-9_]+$/.test(name)) errs.name = "Use lowercase letters, numbers and underscores only";

  if (!form.language.trim()) errs.language = "Language is required";

  if (form.headerType === "TEXT" && !form.headerText.trim()) errs.headerText = "Header text is required";
  if (MEDIA_ACCEPT[form.headerType] && !headerFile) errs.headerFile = "Choose a file for the header";

  if (!body) {
    errs.body = "Body text is required";
  } else if (form.parameterFormat === "POSITIONAL" && vars.some((v) => !/^\d+$/.test(v))) {
    errs.body = "Positional variables must be numbers, like {{1}}";
  } else if (vars.length > 0 && examples.length < vars.length) {
    errs.examples = `Add ${vars.length} example value${vars.length > 1 ? "s" : ""}, comma separated`;
  }

  const badButton = buttons.some(
    (b) =>
      !b.text.trim() ||
      (b.type === "URL" && !/^https?:\/\//i.test(b.value.trim())) ||
      (b.type === "PHONE_NUMBER" && !b.value.trim())
  );
  if (badButton) errs.buttons = "Every button needs a text (and a valid https:// link or phone number)";

  return errs;
}

// Label + control + error / hint text
function Field({ label, htmlFor, error, hint, className = "", children }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-[11px] font-medium text-red-500">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-[11px] text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

// <select> with a chevron icon; options: [[value, label], ...]
function SelectBox({ id, name, value, onChange, options, wrapperClassName = "" }) {
  return (
    <div className={`relative ${wrapperClassName}`}>
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        className={`${fieldClass(false)} h-10 appearance-none pr-9`}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
      />
    </div>
  );
}

/**
 * "Create WhatsApp Template" modal: the form on the left, a live phone preview on the right.
 *
 *  open, onClose
 *  onSubmit({ name, language, category, parameterFormat, headerType, headerText, headerFile,
 *             body, examples: string[], footer, buttons: [{ type, text, url?, phone_number? }] })
 *    - may be async; if it throws, the error message is shown inside the modal
 */
export default function CreateTemplateModal({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [buttons, setButtons] = useState([]); // [{ id, type, text, value }]
  const [headerFile, setHeaderFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState(""); // local preview URL of a chosen header image
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(""); // error coming from the API
  const [saving, setSaving] = useState(false);

  // Keep the latest onClose in a ref so the Escape listener never needs to be re-attached
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const nextButtonId = useRef(1);

  // Reset the form every time the modal opens
  useEffect(() => {
    if (!open) return;
    setForm(emptyForm);
    setButtons([]);
    setHeaderFile(null);
    setErrors({});
    setSubmitError("");
    setSaving(false);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Local preview of a chosen header image (released when the file changes)
  useEffect(() => {
    if (!headerFile || !headerFile.type.startsWith("image/")) {
      setMediaUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(headerFile);
    setMediaUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [headerFile]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({
      ...er,
      [name]: undefined,
      ...(name === "body" ? { examples: undefined } : {}),
      ...(name === "headerType" ? { headerText: undefined, headerFile: undefined } : {}),
    }));
    if (name === "headerType") setHeaderFile(null);
  };

  const addButton = () =>
    setButtons((list) =>
      list.length >= MAX_BUTTONS
        ? list
        : [...list, { id: nextButtonId.current++, type: "QUICK_REPLY", text: "", value: "" }]
    );

  const updateButton = (id, patch) => {
    setButtons((list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    setErrors((er) => ({ ...er, buttons: undefined }));
  };

  const removeButton = (id) => setButtons((list) => list.filter((b) => b.id !== id));

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errs = validate(form, buttons, headerFile);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setSubmitError("");
    try {
      await onSubmit?.({
        ...form,
        examples: parseExamples(form.examples),
        headerFile,
        buttons: buttons.map(toApiButton),
      });
      onClose?.();
    } catch (err) {
      setSubmitError(err.message || "Could not submit the template.");
    } finally {
      setSaving(false);
    }
  };

  // What the phone preview shows (variables are replaced with the example values)
  const preview = {
    headerType: form.headerType,
    headerText: form.headerText,
    headerMediaUrl: mediaUrl,
    body: applyExamples(form.body, parseExamples(form.examples)),
    footer: form.footer,
    buttons: buttons.map((b) => ({ text: b.text.trim() })),
    hasCallPermission: false,
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 font-sans"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="tpl-title"
        className="flex h-[92vh] max-h-[920px] w-full max-w-[1040px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_rgba(15,23,42,0.2)]"
      >
        {/* title */}
        <div className="shrink-0 border-b border-slate-100 px-6 py-4">
          <h2 id="tpl-title" className="text-[18px] font-semibold text-slate-900">
            Create WhatsApp Template
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Submitted templates go to Meta review. Sync later to track approval and quality.
          </p>
        </div>

        {/* form (left) + preview (right). On small screens they stack and the whole area scrolls. */}
        <div
          className={`grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden ${scrollHidden}`}
        >
          {/* ---------------- form ---------------- */}
          <div className={`space-y-4 px-6 py-5 lg:overflow-y-auto ${scrollHidden}`}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field
                label="Template Name"
                htmlFor="tpl-name"
                error={errors.name}
                hint="Lowercase letters, numbers, and underscores only."
              >
                <input
                  id="tpl-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="festival_offer_campaign"
                  className={`${fieldClass(errors.name)} h-10`}
                />
              </Field>

              <Field label="Language" htmlFor="tpl-language" error={errors.language}>
                <input
                  id="tpl-language"
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                  placeholder="en_US"
                  className={`${fieldClass(errors.language)} h-10`}
                />
              </Field>

              <Field label="Category" htmlFor="tpl-category">
                <SelectBox
                  id="tpl-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  options={CATEGORIES}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Parameter Format" htmlFor="tpl-format">
                <SelectBox
                  id="tpl-format"
                  name="parameterFormat"
                  value={form.parameterFormat}
                  onChange={handleChange}
                  options={PARAMETER_FORMATS}
                />
              </Field>

              <Field label="Header Type" htmlFor="tpl-header-type">
                <SelectBox
                  id="tpl-header-type"
                  name="headerType"
                  value={form.headerType}
                  onChange={handleChange}
                  options={HEADER_TYPES}
                />
              </Field>
            </div>

            {form.headerType === "TEXT" && (
              <Field
                label="Header Text"
                htmlFor="tpl-header-text"
                error={errors.headerText}
                hint={`${form.headerText.length}/${HEADER_LIMIT}`}
              >
                <input
                  id="tpl-header-text"
                  name="headerText"
                  value={form.headerText}
                  onChange={handleChange}
                  maxLength={HEADER_LIMIT}
                  placeholder="Festival Offer"
                  className={`${fieldClass(errors.headerText)} h-10`}
                />
              </Field>
            )}

            {MEDIA_ACCEPT[form.headerType] && (
              <Field
                label={`Header ${form.headerType.toLowerCase()}`}
                htmlFor="tpl-header-file"
                error={errors.headerFile}
              >
                <input
                  id="tpl-header-file"
                  type="file"
                  accept={MEDIA_ACCEPT[form.headerType]}
                  onChange={(e) => {
                    setHeaderFile(e.target.files?.[0] ?? null);
                    setErrors((er) => ({ ...er, headerFile: undefined }));
                  }}
                  className={`${fieldClass(errors.headerFile)} h-10 py-1.5 text-[12px] file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-[12px] file:font-medium file:text-slate-700`}
                />
              </Field>
            )}

            <Field
              label="Body Text"
              htmlFor="tpl-body"
              error={errors.body}
              hint={`${form.body.length}/${BODY_LIMIT}`}
            >
              <textarea
                id="tpl-body"
                name="body"
                value={form.body}
                onChange={handleChange}
                maxLength={BODY_LIMIT}
                rows={5}
                placeholder={BODY_PLACEHOLDER}
                className={`${fieldClass(errors.body)} resize-y py-2.5`}
              />
            </Field>

            <Field
              label="Variable Examples"
              htmlFor="tpl-examples"
              error={errors.examples}
              hint={EXAMPLES_HINT}
            >
              <input
                id="tpl-examples"
                name="examples"
                value={form.examples}
                onChange={handleChange}
                placeholder="Yash, ORD123"
                className={`${fieldClass(errors.examples)} h-10`}
              />
            </Field>

            <Field
              label="Footer Text"
              htmlFor="tpl-footer"
              hint={`${form.footer.length}/${FOOTER_LIMIT}`}
            >
              <input
                id="tpl-footer"
                name="footer"
                value={form.footer}
                onChange={handleChange}
                maxLength={FOOTER_LIMIT}
                placeholder="Reply STOP to opt out"
                className={`${fieldClass(false)} h-10`}
              />
            </Field>

            {/* buttons */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-slate-900">Buttons</span>
                <button
                  type="button"
                  onClick={addButton}
                  disabled={buttons.length >= MAX_BUTTONS}
                  className="flex items-center gap-1 text-[12px] font-semibold text-[#0A6BFB] hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
                >
                  <Plus size={13} />
                  Add Button
                </button>
              </div>

              {buttons.length === 0 && (
                <p className="mt-1 text-[11px] text-slate-400">
                  No buttons added (optional, up to {MAX_BUTTONS}).
                </p>
              )}

              <div className="mt-2 space-y-2">
                {buttons.map((b) => (
                  <div key={b.id} className="flex flex-wrap items-center gap-2">
                    <SelectBox
                      id={`tpl-btn-type-${b.id}`}
                      value={b.type}
                      onChange={(e) => updateButton(b.id, { type: e.target.value, value: "" })}
                      options={BUTTON_TYPES}
                      wrapperClassName="w-[150px] shrink-0"
                    />
                    <input
                      value={b.text}
                      onChange={(e) => updateButton(b.id, { text: e.target.value })}
                      maxLength={25}
                      placeholder="Button text"
                      aria-label="Button text"
                      className={`${fieldClass(false)} h-10 min-w-[120px] flex-1`}
                    />
                    {b.type !== "QUICK_REPLY" && (
                      <input
                        value={b.value}
                        onChange={(e) => updateButton(b.id, { value: e.target.value })}
                        placeholder={b.type === "URL" ? "https://example.com" : "+919876543210"}
                        aria-label={b.type === "URL" ? "Button link" : "Button phone number"}
                        className={`${fieldClass(false)} h-10 min-w-[140px] flex-1`}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeButton(b.id)}
                      aria-label="Remove button"
                      className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {errors.buttons && (
                <p className="mt-1 text-[11px] font-medium text-red-500">{errors.buttons}</p>
              )}
            </div>
          </div>

          {/* ---------------- preview ---------------- */}
          <div
            className={`border-t border-slate-100 bg-slate-50 px-6 py-5 lg:overflow-y-auto lg:border-l lg:border-t-0 ${scrollHidden}`}
          >
            <p className={labelClass}>Preview</p>
            {/* h-[360px] = shorter phone (was 460). showCallButton={false} hides the blue call icon. */}
            <TemplatePhone
              template={preview}
              className="w-[280px]"
              chatClassName="h-[360px]"
              showCallButton={false}
            />
          </div>
        </div>

        {/* footer */}
        <div className="shrink-0 border-t border-slate-100 px-6 py-4">
          {submitError && (
            <p role="alert" className="mb-3 text-[12px] font-medium text-red-500">
              {submitError}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-[13px] font-semibold text-slate-800 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Submitting..." : "Submit to Meta"}
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
}