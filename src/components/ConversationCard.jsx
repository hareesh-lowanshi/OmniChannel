import { useState } from "react";
import Tag from "./Tag";
import { formatCardDate, getInitials } from "../utils/managerConversations";

/**
 *  c        : { id, status, assignedTo, channel, name, phone, preview, updatedAt }
 *  agents   : [{ id, name, status }]  (status shows in brackets in the dropdown)
 *  active   : true => this card is the one open in the chat panel
 *  onView   : click on the card or on "View Chat"
 *  onAssign : async (conversationId, agent) => true | false
 *  onClose  : async (conversationId) => void
 */
export default function ConversationCard({ c, agents, active, onView, onAssign, onClose }) {
  const [agentId, setAgentId] = useState("");
  const [busy, setBusy] = useState(false);
  const canAct = c.status !== "CLOSED";
  const { day, time } = formatCardDate(c.updatedAt);
  const initials = getInitials(c.name);
  const isWhatsApp = String(c.channel).toUpperCase() === "WHATSAPP";

  const assign = async () => {
    const agent = agents.find((a) => String(a.id) === agentId);
    if (!agent || busy) return;
    setBusy(true);
    const ok = await onAssign(c.id, agent);
    setBusy(false);
    if (ok) setAgentId("");
  };

  const close = async () => {
    if (busy) return;
    setBusy(true);
    await onClose(c.id);
    setBusy(false);
  };

  return (
    <div
      onClick={onView}
      className={`flex w-full cursor-pointer gap-3 rounded-lg border bg-white p-3 text-left shadow-[0_1px_6px_rgba(15,23,42,0.08)] transition hover:bg-slate-50 ${
        active ? "border-slate-100 border-l-[3px] border-l-[#0A6BFB]" : "border-slate-100"
      }`}
    >
      {/* avatar */}
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
          active ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
        }`}
      >
        {initials}
      </span>

      <div className="min-w-0 flex-1">
        {/* name + date */}
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[13px] font-semibold text-slate-900">{c.name}</p>
          <p className="shrink-0 whitespace-nowrap text-[10px] text-slate-400">
            {day}
            <span className="mx-1.5 text-slate-300">|</span>
            {time}
          </p>
        </div>

        <p className="mt-0.5 text-[11px] text-slate-400">{c.phone}</p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{c.preview}</p>

        {/* tags */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Tag label={isWhatsApp ? "WA" : c.channel} variant={isWhatsApp ? "wa" : "outline"} />
          <Tag label={`#${c.id}`} variant="id" />
          <Tag label={c.assignedTo ? `@${c.assignedTo}` : "Unassigned"} variant="outline" />
        </div>

        {/* actions (a click here does not open the chat twice, so it stops at this wrapper) */}
        <div onClick={(e) => e.stopPropagation()} className="mt-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onView}
              className="h-[34px] shrink-0 rounded-lg bg-blue-50 px-3 text-xs font-medium text-[#0A6BFB] hover:bg-blue-100"
            >
              View Chat
            </button>

            {canAct && (
              <select
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                aria-label="Assign to"
                className="h-[34px] min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none"
              >
                <option value="">Assign to...</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.status ? `${a.name} (${a.status})` : a.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {canAct && (
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                disabled={!agentId || busy}
                onClick={assign}
                className="h-[30px] rounded-lg bg-[#0A6BFB] px-3 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-300"
              >
                Assign
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={close}
                className="h-[30px] rounded-lg bg-red-50 px-3 text-xs font-medium text-red-500 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}