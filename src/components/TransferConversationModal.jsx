import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

const agents = ["Agent 1", "Agent 2", "Agent 3", "Agent 4"];

const labelClass = "mb-1.5 block text-xs font-semibold text-slate-800 xl:text-[13px]";
const selectClass =
  "h-10 w-full appearance-none rounded-lg border border-[#D4D7E3] bg-white pl-3.5 pr-9 text-[13px] " +
  "text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 xl:h-11";
const textareaClass =
  "min-h-[80px] w-full resize-none rounded-lg border border-[#D4D7E3] bg-white p-3 text-[13px] " +
  "text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 xl:min-h-[96px]";

/**
 * "Transfer Conversation" modal.
 *
 *  open      : boolean
 *  onClose   : Cancel / outside click / Esc
 *  onSubmit({ agent, note }) : called on "Transfer Call" click
 *  agentList : string[]        (pass it here when it comes from the API)
 */
export default function TransferConversationModal({ open, onClose, onSubmit, agentList = agents }) {
  const [agent, setAgent] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setAgent("");
    setNote("");
    setSaving(false);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // TODO(API): POST /conversations/:id/transfer  body: { agent, note }
      await onSubmit?.({ agent, note });
      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-3 xl:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        className="max-h-[90dvh] w-[360px] max-w-full overflow-y-auto rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgba(15,23,42,0.2)] [scrollbar-width:none] xl:p-5 [&::-webkit-scrollbar]:hidden"
      >
        <h2 className="text-base font-semibold text-slate-900 xl:text-lg">Transfer Conversation</h2>

        <div className="mt-3 xl:mt-4">
          <label htmlFor="transfer-agent" className={labelClass}>
            Assign to Agent
          </label>
          <div className="relative">
            <select
              id="transfer-agent"
              value={agent}
              onChange={(e) => setAgent(e.target.value)}
              className={selectClass}
            >
              <option value="" disabled>
                Select Agent
              </option>
              {agentList.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        <div className="mt-3 xl:mt-4">
          <label htmlFor="transfer-note" className={labelClass}>
            Add Note
          </label>
          <textarea
            id="transfer-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional Note"
            className={textareaClass}
          />
        </div>

        <div className="mt-4 flex gap-3 xl:mt-5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 flex-1 rounded-lg border border-slate-200 bg-white text-[13px] font-semibold text-slate-800 hover:bg-slate-50 xl:h-11"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!agent || saving}
            className="h-10 flex-1 rounded-lg bg-[#0A6BFB] text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60 xl:h-11"
          >
            {saving ? "Transferring..." : "Transfer Call"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}