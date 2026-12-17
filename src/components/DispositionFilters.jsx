import { Calendar, ChevronsUpDown, Search } from "lucide-react";

const labelClass = "mb-1.5 block text-xs text-slate-800";
const fieldBase =
  "h-10 rounded-lg border border-slate-200 bg-slate-50 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

// Turns the native calendar icon into a transparent overlay over the whole input (a click opens the picker)
const dateOverlay =
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

/**
 * Filter card at the top: From/To date, Dispositions/Agents/Status dropdowns,
 * Search box, page-size select, Apply + Export APRCSV buttons.
 * Compact single-row layout as in Figma (wraps on smaller screens).
 *
 *  value : { to, from, disposition, agent, status, search, pageSize }
 *  onChange(next)
 *  onApply() / onExport()
 *  dispositions / agents / statuses / pageSizes : string[] | number[]
 *  busy : true => Apply disabled
 */
export default function DispositionFilters({
  value,
  onChange,
  onApply,
  onExport,
  dispositions = ["All Dispositions"],
  agents = ["All Agents"],
  statuses = ["All Status"],
  pageSizes = [10, 25, 50],
  busy = false,
}) {
  const set = (patch) => onChange?.({ ...value, ...patch });

  const dateField = (id, label, key, width) => (
    <div style={{ width }} className="shrink-0">
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <Calendar size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
        <input
          id={id}
          type="date"
          value={value[key]}
          onChange={(e) => set({ [key]: e.target.value })}
          className={`${fieldBase} w-full pl-8 pr-2 ${dateOverlay}`}
        />
      </div>
    </div>
  );

  const selectField = (id, label, key, options, width) => (
    <div style={{ width }} className="shrink-0">
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <select
          id={id}
          value={value[key]}
          onChange={(e) => set({ [key]: e.target.value })}
          className={`${fieldBase} w-full appearance-none pl-2.5 pr-7`}
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <ChevronsUpDown size={11} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500" />
      </div>
    </div>
  );

  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-4">
      <div className="flex flex-wrap items-end gap-3">
        {dateField("dd-from", "From", "from", "116px")}
        {dateField("dd-to", "To", "to", "116px")}
        {selectField("dd-disposition", "Dispositions", "disposition", dispositions, "150px")}
        {selectField("dd-agent", "Agents", "agent", agents, "120px")}
        {selectField("dd-status", "Status", "status", statuses, "110px")}

        <div className="min-w-[160px] flex-1">
          <label htmlFor="dd-search" className={labelClass}>Search</label>
          <div className="relative">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
            <input
              id="dd-search"
              value={value.search}
              onChange={(e) => set({ search: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && onApply?.()}
              placeholder="Search names, phones"
              className={`${fieldBase} w-full pl-8 pr-3`}
            />
          </div>
        </div>

        <div style={{ width: "60px" }} className="shrink-0">
          <label htmlFor="dd-pagesize" className="mb-1.5 block text-xs text-transparent">.</label>
          <div className="relative">
            <select
              id="dd-pagesize"
              value={value.pageSize}
              onChange={(e) => set({ pageSize: Number(e.target.value) })}
              className={`${fieldBase} w-full appearance-none pl-2.5 pr-6`}
            >
              {pageSizes.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <ChevronsUpDown size={11} className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        <button
          type="button"
          onClick={onApply}
          disabled={busy}
          className="h-10 shrink-0 rounded-lg bg-[#0A6BFB] px-5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          Apply
        </button>

        <button
          type="button"
          onClick={onExport}
          className="h-10 shrink-0 rounded-lg bg-green-500 px-4 text-xs font-medium text-white hover:bg-green-600"
        >
          Export CSV
        </button>
      </div>
    </section>
  );
}