import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, ChevronsUpDown, Waypoints } from "lucide-react";

import TransferConversationModal from "./TransferConversationModal";
import ScheduleModal from "./ScheduleModal";
import { getAgentDispositions } from "../services/api";
import { fallbackDispositions, mapDispositions } from "../utils/agentWorkspace";

const PLACEHOLDER = "Select";

/**
 * "..." (three-dot) menu opened from ChatHeader.
 * Below xl: popover under the header (top-right), no dark overlay.
 * xl+: centered modal with overlay (as before).
 * "Transfer Conversation" and "Schedule" open their own modals from here.
 *
 *  open        : boolean
 *  onClose     : outside click / Esc / after Save
 *  onSaveOption(disposition)   : "Save" click; { id, name, code } or null when nothing is selected
 *  onTransfer({ agent, note }) : Transfer modal submit
 *  onSchedule({ tab, values }) : Schedule modal Done
 *  onCloseChat : the bottom "Close Chat" button
 *  agentList   : string[] of agent names for the Transfer modal
 */
export default function ChatOptionsMenu({
  open,
  onClose,
  onSaveOption,
  onTransfer,
  onSchedule,
  onCloseChat,
  agentList,
}) {
  const [option, setOption] = useState(PLACEHOLDER);
  const [dispositions, setDispositions] = useState(fallbackDispositions);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const dropdownRef = useRef(null);
  const loadedRef = useRef(false);

  const optionNames = [PLACEHOLDER, ...dispositions.map((d) => d.name)];

  useEffect(() => {
    if (!open) return;
    setOption(PLACEHOLDER);
    setDropdownOpen(false);
    setSaving(false);
  }, [open]);

  // Load the dispositions once, the first time the menu opens
  useEffect(() => {
    if (!open || loadedRef.current) return undefined;
    loadedRef.current = true;
    const controller = new AbortController();

    getAgentDispositions({ signal: controller.signal })
      .then((data) => {
        const list = mapDispositions(data);
        if (list.length > 0) setDispositions(list);
      })
      .catch(() => {
        loadedRef.current = false; // try again next time; the fallback list stays
      });

    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    if (!open || showTransfer || showSchedule) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, showTransfer, showSchedule]);

  // Close the "Select Options" dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const onDown = (e) => dropdownRef.current && !dropdownRef.current.contains(e.target) && setDropdownOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [dropdownOpen]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveOption?.(dispositions.find((d) => d.name === option) ?? null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {open && !showTransfer && !showSchedule
        ? createPortal(
            <div
              className="fixed inset-0 z-[105] flex items-start justify-end p-3 pt-[60px] xl:items-center xl:justify-center xl:bg-slate-900/50 xl:p-4"
              onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
            >
              <div
                role="dialog"
                aria-modal="true"
                className="w-[270px] max-w-full rounded-xl bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.2)] xl:w-[340px] xl:rounded-2xl xl:p-5 xl:shadow-[0_16px_40px_rgba(15,23,42,0.2)]"
              >
                <h2 className="text-sm font-bold text-slate-900 xl:text-lg xl:font-semibold">Chat Options</h2>

                {/* Select Options: custom dropdown with list */}
                <p className="mt-3 text-xs font-medium text-slate-500 xl:mt-4 xl:text-[13px]">Select Options</p>
                <div ref={dropdownRef} className="relative mt-1.5">
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((o) => !o)}
                    aria-haspopup="listbox"
                    aria-expanded={dropdownOpen}
                    className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-[#D4D7E3] bg-white pl-2.5 pr-3 text-left xl:h-11"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                      <Waypoints size={12} />
                    </span>
                    <span className="flex-1 truncate text-[13px] font-semibold text-slate-900">{option}</span>
                    {/* mobile: up/down arrows (as in Figma). desktop: chevron that rotates */}
                    <ChevronsUpDown size={14} className="shrink-0 text-slate-500 xl:hidden" />
                    <ChevronDown
                      size={15}
                      className={`hidden shrink-0 text-slate-500 transition-transform xl:block ${dropdownOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {dropdownOpen && (
                    <ul
                      role="listbox"
                      className="absolute left-0 top-[calc(100%+6px)] z-30 max-h-[260px] w-full overflow-y-auto rounded-[12px] bg-white py-1.5 shadow-[0_12px_30px_rgba(15,23,42,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {optionNames.map((o) => {
                        const selected = o === option;
                        return (
                          <li key={o} role="option" aria-selected={selected} className="px-1.5 py-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setOption(o);
                                setDropdownOpen(false);
                              }}
                              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[14px] font-medium ${
                                selected
                                  ? "rounded-[10px] bg-[#0A6BFB] text-white"
                                  : "rounded-lg text-slate-900 hover:bg-slate-50"
                              }`}
                            >
                              {selected && <Check size={15} className="shrink-0" />}
                              {o}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="h-9 rounded-lg bg-[#0A6BFB] px-6 text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>

                {/* Call Options */}
                <p className="mt-4 text-xs font-medium text-slate-500 xl:mt-5 xl:text-[13px]">Call Options</p>
                <div className="mt-1.5 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowTransfer(true)}
                    className="h-10 flex-1 rounded-lg bg-[#0A6BFB] text-xs font-semibold text-white hover:bg-blue-700 xl:h-11 xl:rounded-full xl:text-[13px]"
                  >
                    Transfer Call
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSchedule(true)}
                    className="h-10 flex-1 rounded-lg bg-[#5B9CFF] text-xs font-semibold text-white hover:bg-blue-500 xl:h-11 xl:rounded-full xl:text-[13px]"
                  >
                    Schedule
                  </button>
                </div>

                <hr className="my-4 border-slate-100 xl:my-5" />

                <button
                  type="button"
                  onClick={() => {
                    onCloseChat?.();
                    onClose?.();
                  }}
                  className="h-10 w-full rounded-lg border border-slate-200 text-[13px] font-semibold text-[#F25C2A] hover:bg-red-50 xl:h-11 xl:rounded-full xl:text-red-500"
                >
                  Close Chat
                </button>
              </div>
            </div>,
            document.body
          )
        : null}

      <TransferConversationModal
        open={open && showTransfer}
        onClose={() => setShowTransfer(false)}
        onSubmit={onTransfer}
        agentList={agentList}
      />

      <ScheduleModal
        open={open && showSchedule}
        onClose={() => setShowSchedule(false)}
        onDone={onSchedule}
      />
    </>
  );
}