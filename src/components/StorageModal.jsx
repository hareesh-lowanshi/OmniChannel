
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

const initialForm = {
  name: "",
  provider: "local",
  basePath: "media",
  publicUrl: "",
  folders: "general",
  active: true,
  isDefault: false,
};

const labelClass = "mb-1.5 block text-[12px] font-semibold text-slate-700";

const inputClass =
  "h-10 w-full rounded-lg border border-[#D4D7E3] bg-white px-3 text-[12px] text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

export default function StorageModal({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm({ ...initialForm });
      setError("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Storage name is required.");
      return;
    }

    if (!form.basePath.trim()) {
      setError("Base path is required.");
      return;
    }

    try {
      await onSubmit?.({
        ...form,
        name: form.name.trim(),
        basePath: form.basePath.trim(),
        folders: form.folders
          .split("\n")
          .map((folder) => folder.trim())
          .filter(Boolean),
      });

      onClose?.();
    } catch (err) {
      setError(err?.message || "Unable to add storage.");
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        className="max-h-[92dvh] w-full max-w-[560px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          Add Storage
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Configure a new media storage provider.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="new-storage-name" className={labelClass}>
              Name
            </label>
            <input
              id="new-storage-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Local Media Library"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="new-storage-provider" className={labelClass}>
              Provider
            </label>
            <div className="relative">
              <select
                id="new-storage-provider"
                name="provider"
                value={form.provider}
                onChange={handleChange}
                className={`${inputClass} appearance-none pr-9`}
              >
                <option value="local">Local Server</option>
                <option value="s3">Amazon S3</option>
                <option value="s3_compatible">S3 Compatible</option>
                <option value="ftp">FTP / SFTP</option>
              </select>
              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="new-storage-path" className={labelClass}>
              Base Path
            </label>
            <input
              id="new-storage-path"
              name="basePath"
              value={form.basePath}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="new-storage-url" className={labelClass}>
              Public Download Base URL
            </label>
            <input
              id="new-storage-url"
              name="publicUrl"
              type="url"
              value={form.publicUrl}
              onChange={handleChange}
              placeholder="https://example.com/media"
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="new-storage-folders" className={labelClass}>
            Permitted Folders
          </label>
          <textarea
            id="new-storage-folders"
            name="folders"
            value={form.folders}
            onChange={handleChange}
            rows={3}
            placeholder={"general\nimages\ndocuments"}
            className="w-full resize-y rounded-lg border border-[#D4D7E3] px-3 py-2 text-[12px] outline-none focus:border-blue-500"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Enter one folder per line.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              name="active"
              checked={form.active}
              onChange={handleChange}
              className="accent-blue-600"
            />
            Active
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              name="isDefault"
              checked={form.isDefault}
              onChange={handleChange}
              className="accent-blue-600"
            />
            Default upload storage
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="h-10 rounded-lg bg-[#16A34A] px-5 text-xs font-semibold text-white hover:bg-green-700"
          >
            Add Storage
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
