import ConversationCard from "./ConversationCard";

const TABS = ["OPEN", "QUEUED", "CLOSED"];

/**
 *  conversations : conversations of the selected tab
 *  loading       : true while the list is being loaded
 *  tab / onTabChange : "OPEN" | "QUEUED" | "CLOSED"
 *  onView(conversation) : card click / View Chat
 */
export default function ManagerConversationList({
  conversations,
  agents,
  activeId,
  loading,
  tab,
  onTabChange,
  onView,
  onAssign,
  onClose,
}) {
  return (
    <section className="flex h-full min-h-0 w-full flex-col p-3 xl:rounded-xl xl:bg-white">
      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTabChange(t)}
            className={`h-[38px] rounded-lg text-xs font-medium transition ${
              tab === t
                ? "bg-[#0A6BFB] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {loading && conversations.length === 0 && (
          <p className="mt-6 text-center text-xs text-slate-400">Loading...</p>
        )}
        {!loading && conversations.length === 0 && (
          <p className="mt-6 text-center text-xs text-slate-400">No conversations found</p>
        )}

        {conversations.map((c) => (
          <ConversationCard
            key={c.id}
            c={c}
            agents={agents}
            active={c.id === activeId}
            onView={() => onView(c)}
            onAssign={onAssign}
            onClose={onClose}
          />
        ))}
      </div>
    </section>
  );
}