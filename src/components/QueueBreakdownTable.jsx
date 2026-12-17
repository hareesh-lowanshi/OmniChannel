const columns = [
  { key: "queue", label: "Queue", align: "left" },
  { key: "agents", label: "Agents" },
  { key: "total", label: "Total" },
  { key: "open", label: "Open" },
  { key: "queued", label: "Queued" },
  { key: "assigned", label: "Assigned" },
  { key: "closed", label: "Closed" },
  { key: "dropped", label: "Dropped" },
  { key: "slaBreach", label: "SLA Breach" },
  { key: "avgWait", label: "Avg Wait" },
  { key: "firstResponse", label: "First Response" },
  { key: "avgHandling", label: "Avg Handling" },
  { key: "avgConversation", label: "Avg Conversation" },
];

const gridCols =
  "grid grid-cols-[minmax(130px,1.5fr)_repeat(12,minmax(60px,1fr))] items-center gap-2 px-4";

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function downloadCsv(rows) {
  const lines = [
    columns.map((c) => csvCell(c.label)).join(","),
    ...rows.map((r) => columns.map((c) => csvCell(r[c.key])).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "queue-breakdown.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * "Queue Breakdown" card: "N Queue Found" chip, Export CSV and the table.
 *
 *  rows    : [{ id, queue, agents, total, open, queued, assigned, closed, dropped,
 *               slaBreach, avgWait, firstResponse, avgHandling, avgConversation }]
 *  loading : boolean
 *  onExport(rows) : optional; without it the CSV file is downloaded directly
 */
export default function QueueBreakdownTable({ rows = [], loading = false, onExport }) {
  const handleExport = () => (onExport ? onExport(rows) : downloadCsv(rows));

  return (
    <section className="rounded-xl border border-slate-200/70 bg-white pb-2">
      {/* title row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* title: 500 / 16px / lh 150% / #101010 */}
        <h2 className="text-[16px] font-medium leading-[1.5] text-[#101010]">Queue Breakdown</h2>

        <div className="flex items-center gap-2.5">
          {/* chip: 500 / 12px */}
          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[12px] font-medium leading-[1.4] text-[#4A5565]">
            {rows.length} {rows.length === 1 ? "Queue" : "Queues"} Found
          </span>
          {/* button: 500 / 12px */}
          <button
            type="button"
            onClick={handleExport}
            disabled={rows.length === 0}
            className="h-8 rounded-lg bg-green-500 px-3.5 text-[13px] font-medium leading-[1.4] text-white hover:bg-green-600 disabled:opacity-60"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="min-w-[1150px]">
          {/* head: 500 / 11px / lh 140% / #868C98 */}
          <div className={`${gridCols} h-10 bg-slate-50 text-[12px] font-medium leading-[1.4] text-[#6B7280]`}>
            {columns.map((c) => (
              <span key={c.key} className={c.align === "left" ? "text-left" : "text-center"}>
                {c.label}
              </span>
            ))}
          </div>

          {/* body */}
          {loading && (
            <p className="px-4 py-6 text-center text-[13px] font-normal leading-[1.5] text-[#868C98]">Loading...</p>
          )}
          {!loading && rows.length === 0 && (
            <p className="px-4 py-6 text-center text-[13px] font-normal leading-[1.5] text-[#868C98]">
              No queues found
            </p>
          )}

          {/* row: 500 / 11px / lh 140% / #0A0A0A */}
          {!loading &&
            rows.map((r) => (
              <div
                key={r.id}
                className={`${gridCols} h-11 border-b border-slate-50 text-[13px] font-normal leading-[1.4] text-[#0A0A0A]`}
              >
                {columns.map((c) => (
                  <span key={c.key} className={`truncate ${c.align === "left" ? "text-left font-medium" : "text-center"}`}>
                    {r[c.key]}
                  </span>
                ))}
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}