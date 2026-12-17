/**
 * Left ka chhota "Distribution" card: title + "N Total" chip, andar content
 * (donut/list) parent se children ke roop mein aata hai; kuch na do to empty state.
 *
 *  total    : number, chip mein dikhta hai
 *  children : andar ka content (chart, list, etc.)
 *  emptyText: children na hone par dikhne wala text
 */
export default function DistributionSummaryCard({ total = 0, children, emptyText = "No data yet" }) {
  return (
    <section className="w-full shrink-0 rounded-xl border border-slate-200/70 bg-white p-4 lg:w-[220px]">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-900">Distribution</h2>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{total} Total</span>
      </div>

      <div className="mt-6 flex min-h-[90px] items-center justify-center">
        {children ?? <p className="text-xs text-slate-400">{emptyText}</p>}
      </div>
    </section>
  );
}