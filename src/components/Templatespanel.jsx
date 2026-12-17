import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ChevronDown, Sparkles } from "lucide-react";

import {
  fetchTemplates,
  selectTemplates,
  selectTemplatesError,
  selectTemplatesStatus,
} from "../store/templatesSlice";

/**
 * "Templates" tab content: template dropdown + Preview Template button.
 * The templates come from the Redux store (WhatsApp templates API).
 *
 *  templates : optional string[] of labels (only if you want to override the store list)
 *  onPreview(label) : called on Preview Template click with the selected label, e.g. "fone_uti_12 (en)"
 *
 * <TemplatesPanel onPreview={(label) => openPreview(label)} />
 */
export default function TemplatesPanel({ templates, onPreview }) {
  const dispatch = useDispatch();
  const fetched = useSelector(selectTemplates);
  const status = useSelector(selectTemplatesStatus);
  const error = useSelector(selectTemplatesError);
  const [selected, setSelected] = useState("");

  // Loads the list once; the thunk skips the request when the list is already in the store
  useEffect(() => {
    dispatch(fetchTemplates());
  }, [dispatch]);

  const loading = status === "idle" || status === "loading";
  const list = templates?.length ? templates : fetched.map((t) => t.label);
  const current = list.includes(selected) ? selected : list[0] ?? "";

  return (
    <div>
      <label htmlFor="template-select" className="mb-1.5 block text-[11px] font-medium text-slate-500">
        Select Template
      </label>

      <div className="relative">
        <span className="absolute left-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-purple-100 text-purple-600">
          <Sparkles size={13} />
        </span>
        <select
          id="template-select"
          value={current}
          onChange={(e) => setSelected(e.target.value)}
          disabled={loading || list.length === 0}
          className="h-10 w-full appearance-none rounded-lg border border-[#D4D7E3] bg-white pl-9 pr-8 text-[13px] font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
        >
          {loading && <option value="">Loading templates...</option>}
          {!loading && list.length === 0 && <option value="">No templates found</option>}
          {list.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <ChevronDown size={15} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
      </div>

      {error && status === "failed" && (
        <p className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-red-500">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => dispatch(fetchTemplates({ force: true }))}
            className="font-semibold hover:underline"
          >
            Retry
          </button>
        </p>
      )}

      <button
        type="button"
        onClick={() => onPreview?.(current)}
        disabled={!current}
        className="mt-4 h-10 w-full rounded-lg bg-[#0A6BFB] text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        Preview Template
      </button>
    </div>
  );
}