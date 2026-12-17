import { formatWhen } from "../utils/softphone";

const statusStyle = {
  ok: "bg-green-50 text-[#067647]",
  failed: "bg-red-50 text-red-600",
};

/**
 * Right column (default view): latest registration attempts as reported by each agent's browser.
 *  items : [{ id, event, status: "ok" | "failed", at, agent, message }]  (see toSipLog in utils/softphone.js)
 */
export default function RecentRegistrations({ items = [] }) {
  return (
    <aside className="w-full rounded-xl border border-slate-200/70 bg-white p-3 shadow-[0_1px_6px_rgba(15,23,42,0.04)] lg:w-[420px] lg:shrink-0 md:p-4">
      <h3 className="text-[14px] font-medium leading-[1.5] text-[#101010] md:text-[16px]">Recent registrations</h3>
      <p className="text-[11px] font-normal leading-[1.5] text-[#868C98]">As reported by each agent&apos;s browser.</p>

      <ul className="mt-3 max-h-[60dvh] divide-y divide-slate-100 overflow-y-auto rounded-lg bg-slate-50 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.length === 0 && <li className="px-3 py-6 text-center text-[11px] text-slate-400">No registrations yet.</li>}

        {items.map((it) => (
          <li key={it.id} className="px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className={`inline-block min-w-[56px] rounded px-1.5 py-0.5 text-center text-[10px] font-semibold leading-none ${statusStyle[it.status] ?? statusStyle.failed}`}>
                {it.event ? String(it.event).toUpperCase() : it.status === "ok" ? "OK" : "FAILED"}
              </span>
              <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-[#1F2937]">{it.agent}</span>
              <span className="shrink-0 whitespace-nowrap text-[10px] font-normal tabular-nums text-[#4B5563]">{formatWhen(it.at)}</span>
            </div>
            {it.message && (
              <p className={`mt-1 text-[11px] leading-[150%] ${it.status === "ok" ? "text-[#4B5563]" : "text-red-600"}`}>
                {it.message}
              </p>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}