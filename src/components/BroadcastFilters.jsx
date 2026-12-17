import { Calendar, ChevronsUpDown } from "lucide-react";

const ALL_CAMPAIGNS = [{ value: "", label: "All Campaigns" }];

// Input / select text: 500 / 15px / lh 150% / letter-spacing -2% / #121212
const fieldBase =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 text-[14px] font-normal leading-[1.5] tracking-normal text-[#121212] " +
  "focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

// Turns the native calendar icon into a transparent overlay over the whole input (a click opens the picker)
const dateOverlay =
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

/**
 * Heading + filter controls of the "Template Delivery Report" card:
 * campaign dropdown, From / To dates, Reset and Export Recipients buttons.
 * (The card around it is drawn by the page.)
 *
 *  value          : { campaign, from, to }   (dates "YYYY-MM-DD"; campaign is an id, "" for all campaigns)
 *  onChange(next)
 *  onRefresh() / onExport()
 *  campaigns      : [{ value, label }]  (default: only "All Campaigns")
 *  busy           : true => Reset is disabled
 *  exportDisabled : true => Export Recipients is disabled (e.g. no rows)
 */
export default function BroadcastFilters({
  value,
  onChange,
  onRefresh,
  onExport,
  campaigns = ALL_CAMPAIGNS,
  busy = false,
  exportDisabled = false,
}) {
  const set = (patch) => onChange?.({ ...value, ...patch });

  const dateField = (id, label, key) => (
    <div className="relative min-w-[150px] flex-1 sm:flex-none">
      <Calendar size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
      <input
        id={id}
        type="date"
        aria-label={label}
        value={value[key]}
        onChange={(e) => set({ [key]: e.target.value })}
        className={`${fieldBase} pl-9 pr-3 ${dateOverlay}`}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        {/* title: 500 / 14px (mobile) -> 16px (md) / lh 150% / #101010 */}
        <h2 className="text-[15px] font-medium leading-[1.5] text-[#101010] md:text-[16px]">
          Template Delivery Report
        </h2>
        {/* subtitle: 400 / 12px / lh 20px / #4E657F */}
        <p className="text-[13px] font-normal leading-[20px] text-[#4E657F]">
          Filter delivery report by campaign and date range.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-[180px]">
          <select
            aria-label="Campaign"
            value={value.campaign}
            onChange={(e) => set({ campaign: e.target.value })}
            className={`${fieldBase} appearance-none pl-3 pr-9`}
          >
            {campaigns.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <ChevronsUpDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
        </div>

        {dateField("broadcast-from", "From date", "from")}
        {dateField("broadcast-to", "To date", "to")}

        {/* buttons: 500 / 14px / lh 150% */}
        <button
          type="button"
          onClick={onRefresh}
          disabled={busy}
          className="h-10 rounded-lg bg-slate-100 px-4 text-[14px] font-medium leading-[1.5] text-[#141414] hover:bg-slate-200 disabled:opacity-60"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={onExport}
          disabled={exportDisabled}
          className="h-10 rounded-lg bg-green-500 px-4 text-[14px] font-medium leading-[1.5] text-white hover:bg-green-600 disabled:opacity-60"
        >
          Export Recipients
        </button>
      </div>
    </div>
  );
}