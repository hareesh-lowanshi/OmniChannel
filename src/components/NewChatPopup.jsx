import { MessageCircle, X } from "lucide-react";

const CHANNEL_LABEL = { whatsapp: "WhatsApp", chat: "Web chat", instagram: "Instagram" };

/**
 * Popup cards for chats that were assigned to this agent (any channel).
 *
 *  items     : [{ conversationId, name, channel, text, at }]
 *  onAccept(conversationId) : the agent takes the chat (it opens in the workspace)
 *  onDismiss(conversationId): closes the card without accepting
 */
export default function NewChatPopup({ items = [], onAccept, onDismiss }) {
  if (items.length === 0) return null;

  return (
    <div
      aria-label="New chat requests"
      className="fixed right-4 top-4 z-[60] flex w-[calc(100vw-2rem)] max-w-[340px] flex-col gap-2 md:top-20"
    >
      {/* only the 3 latest cards are shown */}
      {items.slice(-3).map((item) => (
        <div
          key={item.conversationId}
          role="alert"
          className="rounded-xl border border-slate-200 bg-white p-3 shadow-[0_8px_24px_rgba(15,23,42,0.18)]"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0A6BFB]">
              <MessageCircle size={18} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-slate-900">New chat assigned</p>
              <p className="truncate text-[11px] text-slate-400">
                {item.name ? `${item.name} · ` : ""}
                {CHANNEL_LABEL[item.channel] ?? "Chat"} · Conversation #{item.conversationId}
              </p>
              <p className="mt-1 line-clamp-2 break-words text-[12px] text-slate-600">
                {item.text || "A chat is waiting for you."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onDismiss?.(item.conversationId)}
              aria-label="Dismiss"
              className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onDismiss?.(item.conversationId)}
              className="h-8 rounded-lg px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={() => onAccept?.(item.conversationId)}
              className="h-8 rounded-lg bg-[#0A6BFB] px-4 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Accept
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}