
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Upload, X } from "lucide-react";

const emptyForm = {
  name: "",
  template: "",
  subject: "",
  htmlBody: "",
  textBody: "",
  fromName: "",
  fromEmail: "",
  replyTo: "",
  recipients: "",
  throttle: "10",
  batchSize: "100",
};

const fieldClass =
  "w-full rounded-lg border border-[#D4D7E3] bg-white px-3.5 " +
  "text-[13px] text-slate-800 placeholder:text-slate-400 " +
  "outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

const labelClass =
  "mb-1.5 block text-[12px] font-semibold text-slate-800";

const isValidEmail = (email) =>
  /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(email);

export default function EmailCampaignModal({
  open,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showThrottle, setShowThrottle] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    setForm({ ...emptyForm });
    setErrors({});
    setSaving(false);
    setShowThrottle(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) onClose?.();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  const recipientLines = form.recipients
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const validRecipientCount = recipientLines.filter((line) =>
    isValidEmail(line.split(",")[0].trim())
  ).length;

  const handleCSVImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setErrors((current) => ({
        ...current,
        recipients: "Please select a CSV file.",
      }));
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const lines = String(reader.result || "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const firstCell = (lines[0] || "")
        .split(",")[0]
        .replace(/^["']|["']$/g, "")
        .trim()
        .toLowerCase();

      const rows = ["email", "emails", "email address"].includes(firstCell)
        ? lines.slice(1)
        : lines;

      setForm((current) => ({
        ...current,
        recipients: rows.join("\n"),
      }));

      setErrors((current) => ({
        ...current,
        recipients: "",
      }));
    };

    reader.onerror = () => {
      setErrors((current) => ({
        ...current,
        recipients: "Could not read the CSV file.",
      }));
    };

    reader.readAsText(file);
    event.target.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Campaign name is required.";
    }

    if (!form.subject.trim()) {
      nextErrors.subject = "Subject is required.";
    }

    if (
      recipientLines.some(
        (line) => !isValidEmail(line.split(",")[0].trim())
      )
    ) {
      nextErrors.recipients = "Please check the email addresses.";
    }

    ["fromEmail", "replyTo"].forEach((key) => {
      if (form[key].trim() && !isValidEmail(form[key].trim())) {
        nextErrors[key] = "Please enter a valid email address.";
      }
    });

    if (!Number.isFinite(Number(form.throttle)) || Number(form.throttle) < 0) {
      nextErrors.throttle = "Enter a valid non-negative delay.";
    }

    if (!Number.isInteger(Number(form.batchSize)) || Number(form.batchSize) < 1) {
      nextErrors.batchSize = "Batch size must be at least 1.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    setSaving(true);

    try {
      await onSubmit?.({
        ...form,
        name: form.name.trim(),
        subject: form.subject.trim(),
        validRecipientCount,
      });

      onClose?.();
    } catch (error) {
      setErrors((current) => ({
        ...current,
        submit: error?.message || "Could not save the campaign.",
      }));
    } finally {
      setSaving(false);
    }
  };

  const errorText = (name) =>
    errors[name] ? (
      <p className="mt-1 text-[11px] text-red-500">{errors[name]}</p>
    ) : null;

  const renderInput = (name, label, placeholder, type = "text") => (
    <div key={name}>
      <label htmlFor={`email-${name}`} className={labelClass}>
        {label}
      </label>
      <input
        id={`email-${name}`}
        name={name}
        type={type}
        value={form[name]}
        onChange={updateField}
        placeholder={placeholder}
        className={`${fieldClass} h-10 ${errors[name] ? "border-red-400" : ""}`}
      />
      {errorText(name)}
    </div>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-3 md:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose?.();
      }}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="email-campaign-title"
        className="max-h-[94dvh] w-full max-w-[900px] overflow-y-auto rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgba(15,23,42,0.2)] md:p-6 [scrollbar-width:thin]"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 id="email-campaign-title" className="text-lg font-semibold text-slate-900">
              New Campaign
            </h2>
            <p className="mt-1 text-[11px] text-slate-500">
              Configure your email campaign.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <X size={13} />
            Cancel
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="email-name" className={labelClass}>
              Campaign Name *
            </label>
            <input
              id="email-name"
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="August newsletter"
              className={`${fieldClass} h-10 ${errors.name ? "border-red-400" : ""}`}
            />
            {errorText("name")}
          </div>

          <div>
            <label htmlFor="email-template" className={labelClass}>
              Start from Template
            </label>
            <select
              id="email-template"
              name="template"
              value={form.template}
              onChange={updateField}
              className={`${fieldClass} h-10`}
            >
              <option value="">No template</option>
              <option value="newsletter">Newsletter</option>
              <option value="announcement">Announcement</option>
              <option value="promotion">Promotion</option>
            </select>
            <p className="mt-1 text-[10px] text-slate-500">
              Copies the content in; later template edits won't change this campaign.
            </p>
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="email-subject" className={labelClass}>
            Subject *
          </label>
          <input
            id="email-subject"
            name="subject"
            value={form.subject}
            onChange={updateField}
            placeholder="Your August update, {{1}}"
            className={`${fieldClass} h-10 ${errors.subject ? "border-red-400" : ""}`}
          />
          {errorText("subject")}
        </div>

        <div className="mt-4">
          <label htmlFor="email-htmlBody" className={labelClass}>
            HTML body
          </label>
          <textarea
            id="email-htmlBody"
            name="htmlBody"
            value={form.htmlBody}
            onChange={updateField}
            rows={3}
            placeholder="Enter HTML email content..."
            className={`${fieldClass} min-h-[76px] resize-y py-2.5`}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="email-textBody" className={labelClass}>
            Plain-text body
          </label>
          <textarea
            id="email-textBody"
            name="textBody"
            value={form.textBody}
            onChange={updateField}
            rows={3}
            placeholder="Enter plain-text email content..."
            className={`${fieldClass} min-h-[76px] resize-y py-2.5`}
          />
          <p className="mt-1 text-[10px] text-slate-500">
            Sent as the alternative part. Missing text is a common spam signal.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {renderInput("fromName", "From Name", "Channel default")}
          {renderInput("fromEmail", "From Email", "Channel default", "email")}
          {renderInput("replyTo", "Reply-To", "Reply-to email", "email")}
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900">Recipients</h3>

            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCSVImport}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
            >
              <Upload size={13} />
              Import CSV
            </button>
          </div>

          <p className="mb-2 text-[10px] text-slate-500">
            One per line: email, name, param1, param2
          </p>

          <textarea
            id="email-recipients"
            name="recipients"
            value={form.recipients}
            onChange={updateField}
            rows={3}
            placeholder={"jane@example.com, Jane, ORDER-1234"}
            className={`${fieldClass} min-h-[76px] resize-y py-2.5 ${errors.recipients ? "border-red-400" : ""}`}
          />

          {errorText("recipients")}

          {!errors.recipients && (
            <p className="mt-1 text-[10px] text-slate-500">
              {validRecipientCount} valid recipients
            </p>
          )}
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
          <button
            type="button"
            onClick={() => setShowThrottle((value) => !value)}
            aria-expanded={showThrottle}
            className="flex min-h-[42px] w-full items-center gap-2 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
          >
            <ChevronDown
              size={14}
              className={`transition-transform ${showThrottle ? "rotate-180" : ""}`}
            />
            Sending throttle
          </button>

          {showThrottle && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 p-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="email-throttle" className={labelClass}>
                  Delay between emails (seconds)
                </label>
                <input
                  id="email-throttle"
                  name="throttle"
                  type="number"
                  min="0"
                  value={form.throttle}
                  onChange={updateField}
                  className={`${fieldClass} h-10`}
                />
                {errorText("throttle")}
              </div>

              <div>
                <label htmlFor="email-batchSize" className={labelClass}>
                  Batch size
                </label>
                <input
                  id="email-batchSize"
                  name="batchSize"
                  type="number"
                  min="1"
                  value={form.batchSize}
                  onChange={updateField}
                  className={`${fieldClass} h-10`}
                />
                {errorText("batchSize")}
              </div>
            </div>
          )}
        </div>

        {errorText("submit")}

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] text-slate-500">
            Saved as a draft — you send it from the list.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0A6BFB] px-5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Draft"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
