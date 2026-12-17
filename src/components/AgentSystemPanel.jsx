const statusStyle = {
  online: { pill: "bg-green-50 text-green-600", dot: "bg-green-500" },
  offline: { pill: "bg-orange-50 text-orange-500", dot: "bg-orange-500" },
};

const gridCols = "grid grid-cols-[minmax(140px,1.6fr)_minmax(90px,1fr)_minmax(70px,0.8fr)_minmax(90px,1fr)] items-center gap-2";

/**
 * Agent list panel: status pill badge, status dot on the avatar,
 * full-width gray header strip and a "View All" link.
 *
 * Responsive: on small screens the table scrolls horizontally (header + rows together),
 * on lg the panel takes ~58% of the row, and from xl it is fixed at 840px (Figma width).
 *
 *  agents : [{ id, name, initials, status: "online"|"offline", code, activeChats }]
 *  onViewAll()
 *  loading
 */
export default function AgentSystemPanel({ agents = [], onViewAll, loading = false }) {
  return (
    <section className="flex h-[340px] w-full min-w-0 flex-col overflow-hidden rounded-[10px] border border-slate-200/70 bg-white pb-3 md:h-[373px] lg:w-[58%] lg:shrink-0 xl:w-[840px]">
      <div className="flex items-center justify-between gap-2 px-3 pt-4 md:px-4">
        <h2 className="truncate text-[14px] font-medium leading-[140%] tracking-normal text-black md:text-[16px]">Agent System Panel</h2>
        <button type="button" onClick={onViewAll} className="shrink-0 text-[12px] font-semibold text-[#0A6BFB] hover:underline md:text-[13px]">
          View All
        </button>
      </div>

      {/* horizontal scroll wrapper: header and rows scroll together on small screens */}
      <div className="mt-3 min-h-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex h-full min-w-[480px] flex-col">
          <div className={`${gridCols} bg-slate-50 px-3 py-2.5 text-[11px] text-slate-400 md:px-4 md:text-[12px]`}>
            <span>Agent Name</span>
            <span>Status</span>
            <span>Code</span>
            <span>Active Chats</span>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {loading && <p className="py-6 text-center text-xs text-slate-400">Loading...</p>}
            {!loading && agents.length === 0 && <p className="py-6 text-center text-xs text-slate-400">No agents found</p>}

            {agents.map((a, i) => {
              const s = statusStyle[a.status] ?? statusStyle.offline;
              return (
                <div
                  key={a.id}
                  className={`${gridCols} px-3 py-3 text-[12px] text-slate-800 md:px-4 md:text-[13px] ${
                    i !== agents.length - 1 ? "border-b border-slate-100" : ""
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-500">
                      {a.initials}
                      <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${s.dot}`} />
                    </span>
                    <span className="truncate font-medium text-slate-900">{a.name}</span>
                  </span>

                  <span>
                    {/* backend sends the state in capitals (e.g. OFFLINE); lowercase it first so `capitalize` shows "Offline" */}
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium capitalize md:text-[12px] ${s.pill}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                      {(a.statusLabel ?? a.status).toLowerCase()}
                    </span>
                  </span>

                  <span className="truncate text-slate-700">{a.code}</span>
                  <span className="truncate text-slate-700">{a.activeChats}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}