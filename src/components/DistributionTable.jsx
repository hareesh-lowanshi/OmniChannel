const columns = ["Visitor", "Phone", "Disposition", "Agent Name", "Status", "Date"];
const gridCols = "grid grid-cols-6 items-center gap-3 px-4";

const statusStyle = {
  active: "bg-green-100 text-green-600",
  pending: "bg-amber-100 text-amber-600",
  closed: "bg-slate-100 text-slate-500",
};

/**
 * Right ka bada "Distribution" table card: title + "N Records" chip + table.
 * Data khaali ho to "No Data" dikhta hai (Figma jaisa).
 *
 *  rows    : [{ id, visitor, phone, disposition, agentName, status, date }]
 *  loading : boolean
 */
export default function DistributionTable({ rows = [], loading = false }) {
  return (
    <section className="min-w-0 flex-1 rounded-xl border border-slate-200/70 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-900">Distribution</h2>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
          {rows.length} Records
        </span>
      </div>

      <div className="mt-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="min-w-[640px]">
          <div className={`${gridCols} h-9 rounded-lg bg-slate-50 text-[11px] text-slate-500`}>
            {columns.map((c) => (
              <span key={c} className={c === "Visitor" ? "text-left" : "text-center"}>{c}</span>
            ))}
          </div>

          {loading ? (
            <p className="py-8 text-center text-xs text-slate-400">Loading...</p>
          ) : rows.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No Data</p>
          ) : (
            rows.map((r) => (
              <div key={r.id} className={`${gridCols} h-11 border-b border-slate-50 text-[11px] text-slate-800`}>
                <span className="truncate text-left font-medium">{r.visitor}</span>
                <span className="text-center">{r.phone}</span>
                <span className="text-center">{r.disposition}</span>
                <span className="text-center">{r.agentName}</span>
                <span className="text-center">
                  <span className={`rounded px-2 py-0.5 text-[10px] font-medium capitalize ${statusStyle[r.status] ?? statusStyle.closed}`}>
                    {r.status}
                  </span>
                </span>
                <span className="text-center">{r.date}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}