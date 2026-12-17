import { ArrowLeft, Eye, MessageCircle } from "lucide-react";
import MessageList from "./MessageList";
import { channelLabel, getInitials } from "../utils/managerConversations";

/**
 *  conversation : selected conversation or null (empty state)
 *  messages     : bubble objects for MessageList
 *  closed       : true => "Closed Chat" badge shows in the header
 *  onBack       : mobile back arrow (returns to the list)
 */
export default function ManagerChatPanel({ conversation, messages, closed, onBack }) {
  // No conversation selected => empty state
  if (!conversation) {
    return (
      <section className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white xl:rounded-xl">
        <div className="flex h-14 shrink-0 items-center px-2 xl:hidden">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to conversations"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-900 active:bg-slate-100"
          >
            <ArrowLeft size={24} strokeWidth={2.2} />
          </button>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-slate-400">
          <MessageCircle size={40} strokeWidth={1.5} />
          <p className="text-sm">Select a conversation to view the chat</p>
        </div>
      </section>
    );
  }

  const initials = getInitials(conversation.name);

  return (
    <section className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white xl:rounded-xl">
      {/* Header (same look as the agent chat header) */}
      <div className="flex h-14 shrink-0 items-center gap-1 border-b border-slate-100 bg-white px-2 xl:h-[75px] xl:justify-between xl:gap-3 xl:px-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-900 active:bg-slate-100 xl:hidden"
        >
          <ArrowLeft size={24} strokeWidth={2.2} />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2.5 xl:flex-none xl:gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-600 xl:h-12 xl:w-12 xl:text-sm">
            {initials}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-slate-900">{conversation.name}</h3>
              <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                #{conversation.id}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {conversation.phone}
              <span className="mx-1.5">•</span>
              {channelLabel(conversation.channel)}
            </p>
          </div>
        </div>

        {closed && (
          <span className="shrink-0 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[10px] font-medium text-red-500">
            Closed Chat
          </span>
        )}
      </div>

      <MessageList messages={messages} />

      {/* Read only notice (managers cannot reply from here) */}
      <div className="flex min-h-[56px] shrink-0 items-center justify-center gap-2 border-t border-slate-100 bg-white px-4 py-3 text-center">
        <Eye size={16} className="shrink-0 text-slate-400" />
        <p className="text-xs text-slate-500">
          Read only mode — managers can view ongoing chat but cannot reply from here.
        </p>
      </div>
    </section>
  );
}