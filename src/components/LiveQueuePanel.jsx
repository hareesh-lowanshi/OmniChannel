const statusStyle = {
  online: "bg-green-100 text-green-700",
  waiting: "bg-amber-100 text-amber-600",
  dropped: "bg-red-100 text-red-600",
};

const gridCols =
  "grid grid-cols-[minmax(120px,1.3fr)_minmax(120px,1.2fr)_minmax(80px,0.8fr)_minmax(70px,0.7fr)_minmax(90px,0.9fr)_minmax(90px,0.9fr)_minmax(80px,0.8fr)] items-center gap-2 px-3";

/**
 * "Live Queue Panel": customer-wise live queue table.
 *
 *  rows : [{ id, customerName, customerPhone, queue, wait, dropTime, remaining, status }]
 *  loading
 */
export default function LiveQueuePanel({ rows = [], loading = false }) {
  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-medium leading-[140%] tracking-normal text-black md:text-[16px]">Live Queue Panel</h2>
        <span className="flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-0.5 text-[10px] font-semibold text-green-600">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
          LIVE
        </span>
      </div>

      <div className="mt-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="min-w-[680px]">
          <div className={`${gridCols} h-9 rounded-lg bg-slate-50 text-[10px] text-slate-500`}>
            <span className="text-left">Customer Name</span>
            <span className="text-left">Customer Phone</span>
            <span>Queue</span>
            <span>Wait</span>
            <span>Drop Time</span>
            <span>Remaining</span>
            <span>Status</span>
          </div>

          {loading && <p className="py-6 text-center text-xs text-slate-400">Loading...</p>}
          {!loading && rows.length === 0 && <p className="py-6 text-center text-xs text-slate-400">No active conversations</p>}

          {rows.map((r) => (
            <div key={r.id} className={`${gridCols} h-11 border-b border-slate-50 text-[12px] text-slate-800`}>
              <span className="truncate text-left font-medium">{r.customerName}</span>
              <span className="truncate text-left text-slate-600">{r.customerPhone}</span>
              <span className="text-center text-slate-600">{r.queue}</span>
              <span className="text-center text-slate-600">{r.wait}</span>
              <span className="text-center text-slate-600">{r.dropTime}</span>
              <span className="text-center text-slate-600">{r.remaining}</span>
              <span className="text-center">
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${statusStyle[r.status] ?? statusStyle.waiting}`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {r.status}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}