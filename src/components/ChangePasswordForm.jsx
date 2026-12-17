import { useState } from "react";
import { Check, Eye, EyeOff, KeyRound } from "lucide-react";

const empty = { current: "", next: "", confirm: "" };

// Figma order (2 columns, row-wise)
const rules = [
  { id: "len", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { id: "lower", label: "One lowercase letter", test: (p) => /[a-z]/.test(p) },
  { id: "digit", label: "One numeric digit", test: (p) => /\d/.test(p) },
  { id: "special", label: "One special character", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
  { id: "space", label: "No spaces", test: (p) => p.length > 0 && !/\s/.test(p) },
];
const barColor = ["bg-slate-200", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-green-500"];

const labelClass = "mb-1.5 block text-xs font-medium text-slate-700";
const inputClass =
  "h-[42px] w-full rounded-lg border bg-white pl-3.5 pr-10 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

/**
 * Right card: Change Password
 *
 *  onSubmit({ current, next }) : called on Update Password; if it throws, the error is shown in the card
 *  onCancel                    : optional
 */
export default function ChangePasswordForm({ onSubmit, onCancel }) {
  const [pw, setPw] = useState(empty);
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPw((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: undefined, form: undefined }));
  };

  const results = rules.map((r) => ({ ...r, met: r.test(pw.next) }));
  const passed = results.filter((r) => r.met).length;
  const filled = pw.next ? Math.max(1, Math.ceil((passed / rules.length) * 4)) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pw.current) errs.current = "Current password is required";
    if (passed !== rules.length) errs.next = "Password does not meet all requirements";
    if (pw.confirm !== pw.next) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await onSubmit?.({ current: pw.current, next: pw.next });
      setPw(empty);
    } catch (err) {
      setErrors({ form: err?.message || "Could not update password" });
    } finally {
      setSaving(false);
    }
  };

  // label + password input + eye toggle (kept inside this file)
  const passwordField = (label, key, placeholder, autoComplete) => (
    <div>
      <label htmlFor={key} className={labelClass}>{label}</label>
      <div className="relative">
        <input
          id={key}
          name={key}
          type={show[key] ? "text" : "password"}
          value={pw[key]}
          onChange={handleChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`${inputClass} ${errors[key] ? "border-red-400" : "border-[#D4D7E3]"}`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))}
          aria-label={show[key] ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]"
        >
          {show[key] ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {errors[key] && <p className="mt-1 text-[11px] text-red-500">{errors[key]}</p>}
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full bg-white p-4 md:rounded-xl md:p-5 md:shadow-[0_1px_6px_rgba(15,23,42,0.06)]"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0A6BFB] md:h-9 md:w-9 md:bg-[#0A6BFB] md:text-white">
          <KeyRound size={16} />
        </span>
        <div>
          <h2 className="text-[14px] font-semibold text-slate-900">Change Password</h2>
          <p className="text-xs text-slate-500">Keep your account access secure</p>
        </div>
      </div>

      <div className="mt-4 space-y-3 md:mt-5 md:space-y-4">
        {passwordField("Current Password", "current", "Enter current password", "current-password")}
        {passwordField("New Password", "next", "Minimum 8 characters", "new-password")}

        {/* strength bars + rules */}
        <div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={`h-[3px] flex-1 rounded-full transition-colors ${i <= filled ? barColor[filled] : "bg-slate-200"}`}
              />
            ))}
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
            {results.map((r) => (
              <li
                key={r.id}
                className={`flex items-center gap-1.5 text-[11px] ${r.met ? "text-green-600" : "text-slate-400"}`}
              >
                <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-current">
                  <Check size={9} strokeWidth={3} />
                </span>
                {r.label}
              </li>
            ))}
          </ul>
        </div>

        {passwordField("Confirm New Password", "confirm", "Re-enter new password", "new-password")}
      </div>

      {errors.form && <p role="alert" className="mt-3 text-xs text-red-500">{errors.form}</p>}

      {/* mobile: only a full-width Update Password; desktop: Cancel + Update on the right */}
      <div className="mt-4 flex gap-3 md:mt-5 md:justify-end">
        <button
          type="button"
          onClick={() => {
            setPw(empty);
            setErrors({});
            onCancel?.();
          }}
          className="hidden h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 md:inline-flex"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-60 md:w-auto"
        >
          {saving ? "Updating..." : "Update Password"}
        </button>
      </div>
    </form>
  );
}