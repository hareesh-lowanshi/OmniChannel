// Value colour: default black, danger red (Dropped), warning orange (SLA Breached)
const tiles = [
  { key: "totalConversations", label: "Total Conversations" },
  { key: "queuedNow", label: "Queued Now" },
  { key: "averageWait", label: "Average Wait" },
  { key: "averageFirstResponse", label: "Average First Response" },
  { key: "averageHandling", label: "Average Handling" },
  { key: "averageConversation", label: "Average Conversation" },
  { key: "dropped", label: "Dropped", tone: "danger" },
  { key: "slaBreached", label: "SLA Breached", tone: "warning" },
];

const toneClass = {
  danger: "text-red-600",
  warning: "text-orange-500",
};

/**
 * Card with 8 stat tiles (4 x 2 grid).
 *
 *  stats   : { totalConversations, queuedNow, averageWait, averageFirstResponse,
 *              averageHandling, averageConversation, dropped, slaBreached }
 *  loading : true => values show "—"
 */
export default function QueueStatsGrid({ stats = {}, loading = false }) {
  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-2.5 md:p-3">
      <div className="grid grid-cols-2 gap-2.5 md:gap-3 lg:grid-cols-4">
        {tiles.map(({ key, label, tone }) => (
          <div key={key} className="min-w-0 rounded-lg bg-slate-50 px-3 py-2.5 md:px-4 md:py-3">
            {/* label: 400 / 14px (mobile) -> 16px (md) / lh 150% / #4E657F */}
            <p className="truncate text-[13px] font-normal leading-[1.5] text-[#4E657F] md:text-[14px]">{label}</p>
            {/* value: 700 / 18px (mobile) -> 24px (md) / lh 150% / #101010 */}
            <p
              className={`mt-0.5 break-words text-[18px] font-semibold leading-[1.5] md:text-[20px] ${
                toneClass[tone] ?? "text-[#101010]"
              }`}
            >
              {loading ? "—" : stats[key] ?? "—"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}