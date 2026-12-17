import { Bot, Lock, Megaphone, MessageCircle } from "lucide-react";

const sourceStyle = {
  system: { label: "SYSTEM", Icon: Megaphone, cls: "text-slate-600 bg-slate-100" },
  bot: { label: "BOT", Icon: Bot, cls: "text-[#0A6BFB] bg-blue-50" },
  customer: { label: "CUSTOMER", Icon: MessageCircle, cls: "text-green-600 bg-green-50" },
  closed: { label: "CLOSED", Icon: Lock, cls: "text-red-500 bg-red-50" },
};

/**
 * "Recent Chats / Activity Feed": timeline of system/bot/customer messages.
 *
 *  items : [{ id, source: "system"|"bot"|"customer"|"closed", title, message, time, actionLabel }]
 *  live  : true => shows a green "LIVE" badge on the right
 *  loading
 */
export default function ActivityFeedPanel({ items = [], live = true, loading = false }) {
  return (
    <section className="flex h-[373px] min-w-0 flex-1 flex-col rounded-[10px] border border-slate-200/70 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-medium leading-[140%] tracking-normal text-black md:text-[16px]">Recent Chats / Activity Feed</h2>
        {live && (
          <span className="flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-0.5 text-[10px] font-semibold text-green-600">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
            LIVE
          </span>
        )}
      </div>

      <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {loading && <p className="py-6 text-center text-xs text-slate-400">Loading...</p>}
        {!loading && items.length === 0 && <p className="py-6 text-center text-xs text-slate-400">No activity yet</p>}

        {items.map((item) => {
          const s = sourceStyle[item.source] ?? sourceStyle.system;
          return (
            <div key={item.id} className="rounded-lg border border-slate-100 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${s.cls}`}>
                  <s.Icon size={11} />
                  {s.label}
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">{item.time}</span>
              </div>

              {/* title: 500, 14px, lh 20px, ls -0.6%, #0A0A0A */}
              <p className="mt-1.5 text-[13px] font-medium leading-5 tracking-[-0.006em] text-[#0A0A0A] md:text-[14px]">
                {item.title}
              </p>

              {/* message: 400, 14px, lh 100%, ls -0.6%, #6E7C87 */}
              <p className="mt-1 text-[13px] font-normal leading-[100%] tracking-[-0.006em] text-[#6E7C87] md:text-[14px]">
                {item.message}
              </p>

              {/* badge: Archivo 600, 11px, lh 16px, #2A2A33; white bg, 1px #DBE2EB border, radius 4px, px 8px, h 22px */}
              {item.actionLabel && (
                <button
                  type="button"
                  className="mt-2 inline-flex h-[22px] items-center justify-center rounded-[4px] border border-[#DBE2EB] bg-white px-2 font-['Archivo'] text-[11px] font-semibold leading-4 tracking-normal text-[#2A2A33]"
                >
                  {item.actionLabel}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}