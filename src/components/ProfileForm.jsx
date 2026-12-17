import { useEffect, useRef, useState } from "react";
import { Calendar, Camera } from "lucide-react";

const emptyValues = { displayName: "", email: "", mobile: "", whatsapp: "", dob: "", notes: "" };

const labelClass = "mb-1.5 block text-xs font-medium text-slate-700";
const inputClass =
  "h-[42px] w-full rounded-lg border border-[#D4D7E3] bg-white px-3.5 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

const outlineBtn =
  "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[#0A6BFB] bg-white px-5 text-[13px] font-medium text-[#0A6BFB] hover:bg-blue-50 " +
  "md:flex-none md:border-slate-200 md:text-slate-800 md:hover:bg-slate-50";
const primaryBtn =
  "inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-60 md:flex-none";

const photoBtnMobile =
  "mt-1 inline-flex h-7 items-center justify-center rounded border border-[#0A6BFB] bg-white px-3 text-xs font-medium text-[#0A6BFB] hover:bg-blue-50 disabled:opacity-60 md:hidden";
const photoBtnDesktop =
  "hidden h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 md:inline-flex";

const getInitials = (n = "") =>
  n.trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

/**
 *  onSave(values)      : Save Profile button -> PUT /me/profile (sirf text fields)
 *  onPhotoSelect(file) : photo chunte hi -> POST /me/profile-picture (Save ki zaroorat nahi)
 */
export default function ProfileForm({
  initialValues = emptyValues,
  name = "Agents 2",
  role = "Agent",
  channel = "Whatsapp",
  avatarUrl,
  onSave,
  onPhotoSelect,
}) {
  const [values, setValues] = useState({ ...emptyValues, ...initialValues });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [preview, setPreview] = useState(avatarUrl ?? null);
  const fileInputRef = useRef(null);

  const initialKey = JSON.stringify(initialValues);
  useEffect(() => {
    setValues({ ...emptyValues, ...initialValues });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialKey]);

  // Upload chal raha ho to local preview ko mat badlo
  useEffect(() => {
    if (!uploading) setPreview(avatarUrl ?? null);
  }, [avatarUrl, uploading]);

  // Purana blob URL memory se hatao
  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleChangePhotoClick = () => fileInputRef.current?.click();

  // Photo chunte hi POST /me/profile-picture. Save Profile ka isse koi lena-dena nahi.
  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // same file dobara chun sako
    if (!file) return;

    setSubmitError("");
    setPreview(URL.createObjectURL(file)); // turant preview
    setUploading(true);

    try {
      await onPhotoSelect?.(file);
    } catch (err) {
      setPreview(avatarUrl ?? null); // fail hua to purani photo wapas
      setSubmitError(err?.message || "Photo upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setValues({ ...emptyValues, ...initialValues });
    setSubmitError("");
  };

  // Save Profile: sirf text fields
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (uploading) return;

    setSaving(true);
    try {
      await onSave?.(values);
    } catch (err) {
      setSubmitError(err?.message || "Could not save the profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const field = (label, nameKey, props = {}) => (
    <div className={props.wrapClass}>
      <label htmlFor={nameKey} className={labelClass}>{label}</label>
      <input
        id={nameKey}
        name={nameKey}
        value={values[nameKey]}
        onChange={handleChange}
        className={inputClass}
        {...props.input}
      />
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full border-b border-slate-200 bg-white p-4 md:rounded-xl md:border-b-0 md:p-5 md:shadow-[0_1px_6px_rgba(15,23,42,0.06)]"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelected}
      />

      {/* top strip */}
      <div className="flex items-center justify-between gap-4 md:rounded-lg md:bg-blue-50/70 md:px-4 md:py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#0A6BFB] text-base font-semibold text-white md:h-11 md:w-11">
            {preview ? (
              <img src={preview} alt={name} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center">
                <span className="md:hidden">{getInitials(name)}</span>
                <span className="hidden md:inline">{name.charAt(0).toUpperCase()}</span>
              </span>
            )}
            {uploading && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-[10px]">
                ...
              </span>
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 md:text-[13px]">{name}</p>

            <div className="mt-1 hidden items-center gap-2 md:flex">
              <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] text-slate-700">
                {role}
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] text-slate-700">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                {channel}
              </span>
            </div>

            <button
              type="button"
              onClick={handleChangePhotoClick}
              disabled={uploading}
              className={photoBtnMobile}
            >
              {uploading ? "Uploading..." : "Change Photo"}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleChangePhotoClick}
          disabled={uploading}
          className={photoBtnDesktop}
        >
          <Camera size={16} /> {uploading ? "Uploading..." : "Change Photo"}
        </button>
      </div>

      {/* fields */}
      <div className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 md:mt-5 md:grid-cols-2 md:gap-y-5">
        {field("Display Name", "displayName", { input: { placeholder: "Your full name" } })}
        {field("Email", "email", { input: { type: "email", placeholder: "name@example.com" } })}
        {field("Mobile", "mobile", { input: { type: "tel", placeholder: "+91 99999 99999" } })}
        {field("WhatsApp Number", "whatsapp", { input: { type: "tel", placeholder: "+91 99999 99999" } })}

        <div>
          <label htmlFor="dob" className={labelClass}>Date of Birth</label>
          <div className="relative">
            <input
              id="dob"
              name="dob"
              type="date"
              value={values.dob}
              onChange={handleChange}
              className={`${inputClass} pr-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
            />
            <Calendar size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="notes" className={labelClass}>Other Information</label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            value={values.notes}
            onChange={handleChange}
            placeholder="Notes, location, department.."
            className={`${inputClass} h-auto min-h-[88px] resize-none py-2.5`}
          />
        </div>
      </div>

      {submitError && (
        <p role="alert" className="mt-4 text-xs text-red-500">
          {submitError}
        </p>
      )}

      <div className="mt-4 flex gap-3 md:mt-5 md:justify-end">
        <button type="button" onClick={handleReset} className={outlineBtn}>
          Reset
        </button>
        <button type="submit" disabled={saving || uploading} className={primaryBtn}>
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}