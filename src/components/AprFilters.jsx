import { Calendar, ChevronsUpDown, Search } from "lucide-react";

const ALL_AGENTS = [{ value: "", label: "All Agents" }];

// Figma: label = Inter 400 / 14px / lh 22px / #141414
const labelClass = "mb-1.5 block text-[13px] font-medium leading-5 text-[#141414]";

// Figma: date input = Inter 500 / 15px / lh 150% / letter-spacing -2% / #121212
// (the border colour is added separately: grey normally, red when a date is invalid)
const fieldBase =
  "h-10 w-full rounded-lg border bg-slate-50 text-[14px] font-normal leading-[1.5] tracking-normal text-[#121212] " +
  "placeholder:font-normal placeholder:text-[#868C98] " +
  "focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

const borderClass = (invalid) => (invalid ? "border-red-400" : "border-slate-200");

// Turns the native calendar icon into a transparent overlay over the whole input (a click opens the picker)
const dateOverlay =
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

/**
 * Filter card at the top: To / From date, Agents dropdown, Search box, Search + Export APRCSV buttons.
 *
 *  value          : { to, from, agent, search }   (dates "YYYY-MM-DD"; agent is a user id, "" for all agents)
 *  onChange(next)
 *  onSearch() / onExport()   (Enter in the search box also calls onSearch)
 *  agents         : [{ value, label }]  (default: only "All Agents")
 *  busy           : true => Search button disabled
 *  exportDisabled : true => Export button disabled (e.g. no rows to export)
 *  error          : date error message; shown under the filters, and the invalid date boxes get a red border
 */
export default function AprFilters({
  value,
  onChange,
  onSearch,
  onExport,
  agents = ALL_AGENTS,
  busy = false,
  exportDisabled = false,
  error = "",
}) {
  const set = (patch) => onChange?.({ ...value, ...patch });

  // A date box is invalid when there is an error and the box is empty, or when From is after To
  const reversed = Boolean(value.from && value.to && value.from > value.to);
  const isInvalid = (key) => Boolean(error) && (!value[key] || reversed);

  const dateField = (id, label, key) => (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <Calendar size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
        <input
          id={id}
          type="date"
          value={value[key]}
          onChange={(e) => set({ [key]: e.target.value })}
          aria-invalid={isInvalid(key)}
          className={`${fieldBase} ${borderClass(isInvalid(key))} pl-9 pr-3 ${dateOverlay}`}
        />
      </div>
    </div>
  );

  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-4">
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.5fr_auto]">
        {dateField("apr-from", "From", "from")}
        {dateField("apr-to", "To", "to")}
        

        <div>
          <label htmlFor="apr-agents" className={labelClass}>Agents</label>
          <div className="relative">
            <select
              id="apr-agents"
              value={value.agent}
              onChange={(e) => set({ agent: e.target.value })}
              className={`${fieldBase} ${borderClass(false)} appearance-none pl-3 pr-9`}
            >
              {agents.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
            <ChevronsUpDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        <div>
          <label htmlFor="apr-search" className={labelClass}>Search</label>
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
            <input
              id="apr-search"
              value={value.search}
              onChange={(e) => set({ search: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && onSearch?.()}
              placeholder="Agents, pause codes, date.."
              className={`${fieldBase} ${borderClass(false)} pl-9 pr-3 !text-[14px] !font-normal !tracking-normal`}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onSearch}
            disabled={busy}
            className="h-10 rounded-lg bg-[#0A6BFB] px-5 text-[14px] font-medium leading-[1.5] text-white hover:bg-blue-700 disabled:opacity-60"
          >
            Search
          </button>
          <button
            type="button"
            onClick={onExport}
            disabled={exportDisabled}
            className="h-10 rounded-lg bg-green-500 px-4 text-[14px] font-medium leading-[1.5] text-white hover:bg-green-600 disabled:opacity-60"
          >
            Export APRCSV
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[13px] font-medium leading-[1.5] text-red-500">
          {error}
        </p>
      )}
    </section>
  );
}