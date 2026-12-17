import { formatDuration } from "../utils/agentApr";

const columns = [
  { label: "Date", align: "left" },
  { label: "Agent", align: "left" },
  { label: "Pause Code" },
  { label: "Pause Count" },
  { label: "Active" },
  { label: "First Pause" },
  { label: "Last Resume" },
  { label: "Pause Duration" },
  { label: "Ready Duration" },
];

const gridCols =
  "grid grid-cols-[100px_minmax(100px,1fr)_100px_90px_70px_minmax(170px,1.3fr)_minmax(170px,1.3fr)_110px_130px] items-center gap-3 px-4";

// "7/7/2026 | 01:23:33"
function DateTimeCell({ value }) {
  if (!value) return <span>—</span>;
  return (
    <span className="inline-flex items-center justify-center gap-2">
      <span>{value.date}</span>
      <span className="h-3 w-px bg-slate-300" />
      <span>{value.time}</span>
    </span>
  );
}

/**
 * APR report table.
 *
 *  rows      : [{ id, date, agent, agentId, pauseCode, pauseCount, active,
 *                 firstPause: {date,time}, lastResume: {date,time}, pauseSeconds, readySeconds }]
 *  loading   : boolean
 *  emptyText : text shown when there are no rows (default "No records found")
 */
export default function AprReportTable({ rows = [], loading = false, emptyText = "No records found" }) {
  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-3">
      <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="min-w-[1180px]">
          {/* head — Figma: 500 / 11px / lh 140% / #868C98 */}
          <div
            className={`${gridCols} h-10 rounded-lg bg-slate-50 text-[12px] font-medium leading-[1.4] text-[#6B7280]`}
          >
            {columns.map((c) => (
              <span key={c.label} className={c.align === "left" ? "text-left" : "text-center"}>
                {c.label}
              </span>
            ))}
          </div>

          {loading && (
            <p className="px-4 py-8 text-center text-[13px] font-normal leading-[1.5] text-[#868C98]">Loading...</p>
          )}
          {!loading && rows.length === 0 && (
            <p className="px-4 py-8 text-center text-[13px] font-normal leading-[1.5] text-[#868C98]">{emptyText}</p>
          )}

          {/* row — Figma: 500 / 11px / lh 140% / #0A0A0A */}
          {!loading &&
            rows.map((r) => (
              <div
                key={r.id}
                className={`${gridCols} h-[52px] border-b border-slate-50 text-[13px] font-normal leading-[1.4] text-[#0A0A0A]`}
              >
                <span>{r.date}</span>

                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium leading-[1.4] text-[#0A0A0A]">{r.agent}</span>
                  <span className="block text-[11px] font-normal leading-[1.4] text-[#868C98]">{r.agentId}</span>
                </span>

                <span className="text-center">
                  {r.pauseCode ? (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[12px] font-medium leading-[1.4] text-amber-600">
                      {r.pauseCode}
                    </span>
                  ) : (
                    "—"
                  )}
                </span>

                <span className="text-center">{r.pauseCount}</span>
                <span className="text-center">{r.active}</span>
                <span className="text-center"><DateTimeCell value={r.firstPause} /></span>
                <span className="text-center"><DateTimeCell value={r.lastResume} /></span>
                <span className="text-center">{formatDuration(r.pauseSeconds)}</span>
                <span className="text-center">{formatDuration(r.readySeconds)}</span>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}