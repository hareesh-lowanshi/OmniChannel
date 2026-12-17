import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FileText, X } from "lucide-react";

import { getMediaList } from "../services/api";
import { mapServerMedia } from "../utils/agentWorkspace";

const TITLES = {
  image: "Server Photos",
  video: "Server Videos",
  audio: "Server Audio",
  document: "Server Documents",
};

/**
 * Picker for the "Server Photo / Video / Audio / Document" rows of the attachment panel.
 *
 *  open    : boolean
 *  kind    : "image" | "video" | "audio" | "document"
 *  onClose : X / outside click / Esc
 *  onPick(item) : a file is clicked; item = { id, name, url, mime, kind }
 */
export default function ServerMediaModal({ open, kind, onClose, onPick }) {
  const [state, setState] = useState({ items: [], loading: false, error: "" });
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open || !kind) return undefined;
    const controller = new AbortController();
    setState({ items: [], loading: true, error: "" });

    getMediaList({ type: kind, signal: controller.signal })
      .then((data) => setState({ items: mapServerMedia(data, kind), loading: false, error: "" }))
      .catch((e) => {
        if (controller.signal.aborted) return;
        setState({ items: [], loading: false, error: e.message || "Could not load files." });
      });

    return () => controller.abort();
  }, [open, kind]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const { items, loading, error } = state;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-3 xl:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[80dvh] w-[360px] max-w-full flex-col rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgba(15,23,42,0.2)] xl:p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 xl:text-lg">{TITLES[kind] ?? "Server Media"}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X size={15} />
          </button>
        </div>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {loading && <p className="py-8 text-center text-xs text-slate-400">Loading...</p>}
          {!loading && error && <p className="py-8 text-center text-xs text-red-500">{error}</p>}
          {!loading && !error && items.length === 0 && (
            <p className="py-8 text-center text-xs text-slate-400">No files found</p>
          )}

          {kind === "image" ? (
            <div className="grid grid-cols-3 gap-2">
              {items.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onPick?.(f)}
                  title={f.name}
                  className="aspect-square overflow-hidden rounded-lg border border-slate-200 hover:border-[#0A6BFB]"
                >
                  <img src={f.url} alt={f.name} loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              {items.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onPick?.(f)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-[13px] font-medium text-slate-800 hover:bg-slate-50"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#0A6BFB]">
                    <FileText size={15} />
                  </span>
                  <span className="truncate">{f.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}