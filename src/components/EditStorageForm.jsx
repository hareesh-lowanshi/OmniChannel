import { useEffect, useState } from "react";
import { ChevronDown, X } from "lucide-react";

import { DEFAULT_FOLDERS, isValidFolder, normalizeFolder } from "../utils/fileStorage";

const labelClass = "mb-1.5 block text-[13px] font-semibold text-slate-800";
const fieldClass =
  "w-full rounded-lg border border-[#D4D7E3] bg-white px-3.5 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

// TODO: add more providers here when the backend supports them
const BASE_PROVIDERS = [
  ["local", "Local Storage"],
  ["s3", "S3 Compatible / AWS S3"],
];

const emptyForm = {
  name: "",
  provider: "local",
  basePath: "",
  publicBaseUrl: "",
  endpointUrl: "",
  bucketName: "",
  region: "",
  username: "",
  accessKey: "",
  secretKey: "",
  password: "",
  folders: [],
  settings: {},
  active: true,
  isDefault: false,
};

// what the Create Storage form starts with
const createForm = { ...emptyForm, folders: DEFAULT_FOLDERS };

// provider (from the API) -> form values
function toForm(p) {
  return {
    ...emptyForm,
    name: p.name,
    provider: p.provider,
    basePath: p.basePath,
    publicBaseUrl: p.publicBaseUrl,
    endpointUrl: p.endpointUrl,
    bucketName: p.bucketName,
    region: p.region,
    username: p.username,
    folders: p.folders,
    settings: p.settings,
    active: p.active,
    isDefault: p.isDefault,
  };
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex items-center gap-2.5"
    >
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ${
          checked ? "bg-[#0A6BFB]" : "bg-slate-300"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
      <span className="text-[13px] font-medium text-slate-700">{label}</span>
    </button>
  );
}

/**
 * Form card of one storage. It is used for two things:
 *  mode="edit"   (default) : edits `provider`
 *  mode="create"           : empty form for a new storage (header "+ Add Storage"); starts with the default folders
 *
 *  provider      : one row from mapFileStorageConfigs() (edit mode only)
 *  onSave(form)  : async; the page shows the success / error toast
 *  onDisable()   : the red Disable button was clicked (shown only for an active storage in edit mode);
 *                  the page asks for confirmation and calls the API
 */
export default function EditStorageForm({ provider, mode = "edit", onSave, onDisable }) {
  const isCreate = mode === "create";

  const [form, setForm] = useState(() => (isCreate ? createForm : provider ? toForm(provider) : emptyForm));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Permitted folders input
  const [folderInput, setFolderInput] = useState("");
  const [folderError, setFolderError] = useState("");

  // Load the selected provider (or the empty create form) into the form.
  // Also runs again after a save + reload, because `provider` is a new object then.
  useEffect(() => {
    if (isCreate) setForm(createForm);
    else if (provider) setForm(toForm(provider));
    else return;
    setErrors({});
    setFolderInput("");
    setFolderError("");
  }, [provider, isCreate]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    set({ [name]: value });
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  /* ---------------- permitted folders ---------------- */

  // Adds one or many folders (typed, or pasted separated by commas / new lines)
  const addFolders = (text) => {
    const parts = String(text)
      .split(/[\n,]+/)
      .map(normalizeFolder)
      .filter(Boolean);
    if (parts.length === 0) {
      setFolderInput("");
      return;
    }

    const bad = parts.find((f) => !isValidFolder(f));
    if (bad) {
      setFolderError(`"${bad}" is not valid. Use letters, numbers, "-" and "_" (nested like campaigns/images is fine).`);
      return;
    }

    setForm((f) => ({ ...f, folders: [...new Set([...f.folders, ...parts])] }));
    setErrors((er) => ({ ...er, folders: undefined }));
    setFolderInput("");
    setFolderError("");
  };

  const removeFolder = (folder) =>
    setForm((f) => ({ ...f, folders: f.folders.filter((x) => x !== folder) }));

  const onFolderKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault(); // Enter must not submit the form
      addFolders(folderInput);
    } else if (e.key === "Backspace" && !folderInput && form.folders.length > 0) {
      removeFolder(form.folders[form.folders.length - 1]);
    }
  };

  const onFolderPaste = (e) => {
    const text = e.clipboardData.getData("text");
    if (/[\n,]/.test(text)) {
      e.preventDefault();
      addFolders(text);
    }
  };

  /* ---------------- submit ---------------- */

  // Base Path is optional (the backend accepts an empty one)
  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (form.provider === "s3" && !form.bucketName.trim()) errs.bucketName = "Bucket name is required";
    if (form.folders.length === 0) errs.folders = "Add at least one folder";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // a folder typed but not yet added (no Enter pressed) is added first
    if (folderInput.trim()) {
      addFolders(folderInput);
      return;
    }

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await onSave?.(form);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (isCreate) setForm(createForm);
    else if (provider) setForm(toForm(provider));
    else return;
    setErrors({});
    setFolderInput("");
    setFolderError("");
  };

  const isS3 = form.provider === "s3";
  const isOtherRemote = form.provider !== "local" && !isS3;

  // The current provider is always in the dropdown, even if it is not in BASE_PROVIDERS
  const providerOptions = BASE_PROVIDERS.some(([v]) => v === form.provider)
    ? BASE_PROVIDERS
    : [...BASE_PROVIDERS, [form.provider, form.provider.toUpperCase()]];

  const secretHint = (saved) => (saved ? "Saved. Leave blank to keep it" : "");

  return (
    <section className="min-w-0 flex-1 rounded-xl border border-slate-200/70 bg-white p-4">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* top header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{isCreate ? "Create Storage" : "Edit Storage"}</h3>
            <p className="text-[11px] text-slate-500">
              {isCreate ? "Add a new upload destination" : `#${provider?.id} - ${provider?.type}`}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
              form.active ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-500"
            }`}
          >
            {form.active ? "Active" : "Inactive"}
          </span>
        </div>

        {/* name & provider */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="storage-name" className={labelClass}>Name</label>
            <input
              id="storage-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="S3 Media Bucket"
              className={`${fieldClass} h-11 ${errors.name ? "border-red-400" : ""}`}
            />
            {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="storage-provider" className={labelClass}>Provider</label>
            <div className="relative">
              <select
                id="storage-provider"
                name="provider"
                value={form.provider}
                onChange={handleChange}
                className={`${fieldClass} h-11 appearance-none pr-9`}
              >
                {providerOptions.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        </div>

        {/* base path & public url */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="storage-basepath" className={labelClass}>Base Path</label>
            <input
              id="storage-basepath"
              name="basePath"
              value={form.basePath}
              onChange={handleChange}
              placeholder="optional base folder e.g. media"
              className={`${fieldClass} h-11`}
            />
          </div>
          <div>
            <label htmlFor="storage-publicurl" className={labelClass}>Public Download Base URL</label>
            <input
              id="storage-publicurl"
              name="publicBaseUrl"
              value={form.publicBaseUrl}
              onChange={handleChange}
              placeholder="https://cdn.example.com/media"
              className={`${fieldClass} h-11`}
            />
          </div>
        </div>

        {/* S3 settings */}
        {isS3 && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="storage-endpoint" className={labelClass}>Endpoint URL</label>
                <input id="storage-endpoint" name="endpointUrl" value={form.endpointUrl} onChange={handleChange} className={`${fieldClass} h-11`} />
              </div>
              <div>
                <label htmlFor="storage-bucket" className={labelClass}>Bucket Name</label>
                <input
                  id="storage-bucket"
                  name="bucketName"
                  value={form.bucketName}
                  onChange={handleChange}
                  className={`${fieldClass} h-11 ${errors.bucketName ? "border-red-400" : ""}`}
                />
                {errors.bucketName && <p className="mt-1 text-[11px] text-red-500">{errors.bucketName}</p>}
              </div>
              <div>
                <label htmlFor="storage-region" className={labelClass}>Region</label>
                <input id="storage-region" name="region" value={form.region} onChange={handleChange} className={`${fieldClass} h-11`} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="storage-access" className={labelClass}>Access Key</label>
                <input
                  id="storage-access"
                  name="accessKey"
                  value={form.accessKey}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder={secretHint(provider?.hasAccessKey)}
                  className={`${fieldClass} h-11`}
                />
              </div>
              <div>
                <label htmlFor="storage-secret" className={labelClass}>Secret Key</label>
                <input
                  id="storage-secret"
                  name="secretKey"
                  type="password"
                  value={form.secretKey}
                  onChange={handleChange}
                  autoComplete="new-password"
                  placeholder={secretHint(provider?.hasSecretKey)}
                  className={`${fieldClass} h-11`}
                />
              </div>
            </div>
          </>
        )}

        {/* other remote providers (host / username / password) */}
        {isOtherRemote && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="storage-endpoint" className={labelClass}>Host / Endpoint</label>
              <input id="storage-endpoint" name="endpointUrl" value={form.endpointUrl} onChange={handleChange} className={`${fieldClass} h-11`} />
            </div>
            <div>
              <label htmlFor="storage-username" className={labelClass}>Username</label>
              <input id="storage-username" name="username" value={form.username} onChange={handleChange} autoComplete="off" className={`${fieldClass} h-11`} />
            </div>
            <div>
              <label htmlFor="storage-password" className={labelClass}>Password</label>
              <input
                id="storage-password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                placeholder={secretHint(provider?.hasPassword)}
                className={`${fieldClass} h-11`}
              />
            </div>
          </div>
        )}

        {/* permitted folders */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="storage-folders" className="block text-[13px] font-semibold text-slate-800">
              Permitted Folders
            </label>
            <span className="text-[11px] text-slate-500">{form.folders.length} folder(s)</span>
          </div>
          <p className="mb-1.5 text-[11px] text-slate-400">
            Users can upload only into these folders. Type a folder and press Enter (or comma) to add it. Nested folders like campaigns/images are allowed.
          </p>

          <div
            className={`flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2.5 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 ${
              errors.folders || folderError ? "border-red-400" : "border-[#D4D7E3]"
            }`}
          >
            {form.folders.map((folder) => (
              <span
                key={folder}
                className="flex items-center gap-1 rounded-md bg-blue-50 py-1 pl-2.5 pr-1.5 text-[12px] font-medium text-blue-700"
              >
                {folder}
                <button
                  type="button"
                  onClick={() => removeFolder(folder)}
                  aria-label={`Remove ${folder}`}
                  className="flex h-4 w-4 items-center justify-center rounded text-blue-500 hover:bg-blue-100"
                >
                  <X size={11} />
                </button>
              </span>
            ))}

            <input
              id="storage-folders"
              value={folderInput}
              onChange={(e) => {
                setFolderInput(e.target.value);
                setFolderError("");
              }}
              onKeyDown={onFolderKeyDown}
              onPaste={onFolderPaste}
              onBlur={() => folderInput.trim() && addFolders(folderInput)}
              placeholder={form.folders.length ? "Add folder..." : "e.g. images"}
              className="h-7 min-w-[120px] flex-1 border-0 bg-transparent px-1 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {(folderError || errors.folders) && (
            <p className="mt-1 text-[11px] font-medium text-red-500">{folderError || errors.folders}</p>
          )}
        </div>

        {/* toggles */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-2">
          <Toggle checked={form.active} onChange={() => set({ active: !form.active })} label="Active" />
          <Toggle checked={form.isDefault} onChange={() => set({ isDefault: !form.isDefault })} label="Default upload storage" />
        </div>

        {/* bottom actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Reset
          </button>
          {!isCreate && provider?.active && onDisable && (
            <button
              type="button"
              onClick={onDisable}
              className="rounded-lg bg-red-50 px-4 py-2.5 text-[13px] font-semibold text-red-700 hover:bg-red-100"
            >
              Disable
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#0A6BFB] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Storage"}
          </button>
        </div>
      </form>
    </section>
  );
}