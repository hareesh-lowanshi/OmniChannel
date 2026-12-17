import { useState } from "react";
import { X } from "lucide-react";
import { MIN_PASSWORD_LENGTH, USER_CHANNELS, USER_ROLES } from "../utils/users";

const labelClass = "mb-1 block text-[11px] font-medium text-slate-700";
const fieldClass =
  "h-9 w-full rounded-lg border border-[#D4D7E3] bg-white px-3 text-[12px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 " +
  "disabled:bg-slate-50 disabled:text-slate-500";

const TITLES = { create: "Create User", edit: "Edit User", reset: "Reset Password" };
const SUBMIT = { create: "Save", edit: "Save", reset: "Reset" };
const PASSWORD_LABEL = {
  create: "Password",
  edit: "New Password (leave blank to keep current)",
  reset: "New Password",
};

/**
 * Side panel (same idea as the Wrap-up panel on My Calls) used for 3 things:
 *  mode="create" : empty form
 *  mode="edit"   : username, optional new password, role, channel, active
 *  mode="reset"  : only the new password (username is read-only)
 *  user          : the selected user (not needed for create)
 *  onSave({ username, password, role, channel, active }) : if it throws, the message is shown in the panel
 *  onClose       : X / Cancel
 * Render it with key={`${mode}-${user?.id}`} so the fields reset when another user is chosen.
 */
export default function UserPanel({ mode = "edit", user, onSave, onClose }) {
  const isCreate = mode === "create";
  const isReset = mode === "reset";

  const [values, setValues] = useState({
    username: user?.username ?? "",
    password: "",
    role: user?.role ?? "agent",
    channel: user?.channel ?? "WhatsApp", // Create starts with WhatsApp
    active: user?.active ?? true,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined, form: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errs = {};
    if (!isReset && !values.username.trim()) errs.username = "Username is required";
    if ((isCreate || isReset) && !values.password) errs.password = "Password is required";
    else if (values.password && values.password.length < MIN_PASSWORD_LENGTH) {
      errs.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await onSave?.({ ...values, username: values.username.trim() });
    } catch (err) {
      setErrors({ form: err?.message || "Could not save. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside className="max-h-[85dvh] w-full overflow-y-auto rounded-t-xl border border-slate-200 bg-white p-4 shadow-[0_-4px_16px_rgba(15,23,42,0.12)] lg:max-h-none lg:overflow-visible lg:rounded-xl lg:shadow-[0_1px_6px_rgba(15,23,42,0.06)]">
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-[14px] font-semibold leading-[150%] text-[#1F2937]">{TITLES[mode]}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={14} />
          </button>
        </div>

        <div className="mt-3">
          <label htmlFor="user-username" className={labelClass}>Username</label>
          <input
            id="user-username"
            name="username"
            value={values.username}
            onChange={handleChange}
            disabled={isReset}
            placeholder={isCreate ? "Username" : undefined}
            autoComplete="off"
            className={`${fieldClass} ${errors.username ? "border-red-400" : ""}`}
          />
          {errors.username && <p className="mt-1 text-[11px] text-red-500">{errors.username}</p>}
        </div>

        <div className="mt-3">
          <label htmlFor="user-password" className={labelClass}>{PASSWORD_LABEL[mode]}</label>
          <input
            id="user-password"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            autoComplete="new-password"
            className={`${fieldClass} ${errors.password ? "border-red-400" : ""}`}
          />
          {errors.password && <p className="mt-1 text-[11px] text-red-500">{errors.password}</p>}
        </div>

        {!isReset && (
          <>
            <div className="mt-3">
              <label htmlFor="user-role" className={labelClass}>Role</label>
              <select id="user-role" name="role" value={values.role} onChange={handleChange} className={fieldClass}>
                {USER_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            <div className="mt-3">
              <label htmlFor="user-channel" className={labelClass}>Channel</label>
              <select id="user-channel" name="channel" value={values.channel} onChange={handleChange} className={fieldClass}>
                {USER_CHANNELS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
                {/* a channel the list does not know (set by the backend) stays selectable */}
                {values.channel && !USER_CHANNELS.some((c) => c.value === values.channel) && (
                  <option value={values.channel}>{values.channel}</option>
                )}
              </select>
            </div>

            <label htmlFor="user-active" className="mt-3 flex cursor-pointer items-center gap-2 text-[12px] text-slate-700">
              <input
                id="user-active"
                name="active"
                type="checkbox"
                checked={values.active}
                onChange={handleChange}
                className="h-3.5 w-3.5 accent-[#0A6BFB]"
              />
              Active
            </label>
          </>
        )}

        {errors.form && <p role="alert" className="mt-3 text-xs text-red-500">{errors.form}</p>}

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-800 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-8 rounded-lg bg-[#0A6BFB] px-4 text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : SUBMIT[mode]}
          </button>
        </div>
      </form>
    </aside>
  );
}