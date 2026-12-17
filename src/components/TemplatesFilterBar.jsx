import { ChevronsUpDown, Search } from "lucide-react";

const fieldBase =
  "h-10 rounded-lg border border-slate-200 bg-slate-50 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

/**
 * Filter card at the top: Search box, Status and Quality dropdowns, and a Search button.
 *
 *  value : { search, status, quality }
 *  onChange(next)
 *  onSearch()    (Enter in the search box also calls it)
 *  statuses / qualities : string[]
 *  busy : true => Search button disabled
 */
export default function TemplatesFilterBar({
  value,
  onChange,
  onSearch,
  statuses = ["All Status"],
  qualities = ["All Quality"],
  busy = false,
}) {
  const set = (patch) => onChange?.({ ...value, ...patch });

  const selectField = (id, label, key, options) => (
    <div className="min-w-0 flex-1 md:w-[170px] md:flex-none md:shrink-0">
      <label htmlFor={id} className="mb-1.5 block text-xs text-slate-800">{label}</label>
      <div className="relative">
        <select
          id={id}
          value={value[key]}
          onChange={(e) => set({ [key]: e.target.value })}
          className={`${fieldBase} w-full appearance-none pl-3 pr-8`}
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <ChevronsUpDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
      </div>
    </div>
  );

  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-3 md:p-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full min-w-0 md:min-w-[220px] md:flex-1">
          <label htmlFor="tpl-search" className="mb-1.5 block text-xs text-slate-800">Search</label>
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="tpl-search"
              value={value.search}
              onChange={(e) => set({ search: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && onSearch?.()}
              placeholder="Search template, body, language.."
              className={`${fieldBase} w-full pl-9 pr-3`}
            />
          </div>
        </div>

        {selectField("tpl-status", "Status", "status", statuses)}
        {selectField("tpl-quality", "Quality", "quality", qualities)}

        <button
          type="button"
          onClick={onSearch}
          disabled={busy}
          className="h-10 w-full shrink-0 rounded-lg bg-[#0A6BFB] px-6 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60 md:w-auto"
        >
          Search
        </button>
      </div>
    </section>
  );
}