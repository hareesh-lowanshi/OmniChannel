import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import UploadStoragePanel from "./UploadStoragePanel";
import TemplatesPanel from "./TemplatesPanel";

const tabs = [
  { id: "upload", label: "Upload Storage" },
  { id: "templates", label: "Templates" },
];

// mobile: two separate pills (active = blue, inactive = white with border)
// xl+: one gray rounded container with the active tab filled (as before)
const tabBtn = (active) =>
  `h-8 flex-1 rounded-full text-xs font-medium transition xl:h-9 xl:text-[13px] ${
    active
      ? "bg-[#0A6BFB] text-white"
      : "border border-slate-200 bg-white text-slate-700 xl:border-0 xl:bg-transparent xl:hover:bg-slate-100"
  }`;

/**
 * Popover opened by the grid button in MessageInput.
 * Two tabs inside: "Upload Storage" and "Templates" (each is its own component).
 *
 * Rendered into document.body with a portal, so a parent's overflow-hidden
 * (like the rounded ChatWindow card) never clips it.
 *
 *  open        : boolean
 *  anchorRef   : ref of the button the popup opens above
 *  onClose     : close on outside click / Esc
 *  onSelectFile(id)         : comes from UploadStoragePanel
 *  onPreviewTemplate(label) : comes from TemplatesPanel, label like "fone_uti_12 (en)"
 *  templates   : string[]  (optional). When omitted, TemplatesPanel loads the list from the WhatsApp templates API.
 */
export default function AttachmentPanel({
  open,
  anchorRef,
  onClose,
  onSelectFile,
  onPreviewTemplate,
  templates,
}) {
  const [tab, setTab] = useState("upload");
  const panelRef = useRef(null);
  const [pos, setPos] = useState(null);

  // position the popup above the button, aligned to its left edge
  useLayoutEffect(() => {
    if (!open || !anchorRef?.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setPos({ left: rect.left, bottom: window.innerHeight - rect.top + 10 });
  }, [open, anchorRef]);

  // close on outside tap/click, Esc and window resize
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        !anchorRef?.current?.contains(e.target)
      ) {
        onClose?.();
      }
    };
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onClose);
    };
  }, [open, onClose, anchorRef]);

  if (!open || !pos) return null;

  return createPortal(
    <div
      ref={panelRef}
      style={{ position: "fixed", left: pos.left, bottom: pos.bottom }}
      className="z-[100] w-[240px] max-w-[calc(100vw-24px)] rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_12px_30px_rgba(15,23,42,0.16)] xl:w-[280px]"
    >
      {/* tabs */}
      <div className="mb-3 flex gap-2 xl:gap-0 xl:rounded-full xl:bg-slate-100 xl:p-1">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={tabBtn(tab === t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "upload" ? (
        <UploadStoragePanel
          onSelect={(id) => {
            onSelectFile?.(id);
            onClose?.();
          }}
        />
      ) : (
        <TemplatesPanel templates={templates} onPreview={onPreviewTemplate} />
      )}
    </div>,
    document.body
  );
}