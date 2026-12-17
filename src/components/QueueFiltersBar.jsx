import { ArrowRight, Calendar, Search } from "lucide-react";

const dateOverlay =
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

// "2026-08-03" => "03 Aug"
function shortDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

// One date: icon + label inside the pill, with a transparent date input laid over it
function DateField({ id, value, onChange }) {
  return (
    <div className="relative flex items-center gap-1.5">
      <Calendar size={15} className="shrink-0 text-[#0A6BFB]" />
      <span className="whitespace-nowrap text-[13px] font-medium leading-5 text-[#101010] md:text-[14px]">
        {shortDate(value)}
      </span>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className={`absolute inset-0 h-full w-full cursor-pointer opacity-0 ${dateOverlay}`}
      />
    </div>
  );
}

/**
 * Right-side filter row next to the "Queue Management" heading:
 * date range (one pill with an arrow in the middle) and search box (pill).
 *
 *  dateFrom / dateTo : "YYYY-MM-DD"
 *  onDateChange({ dateFrom, dateTo })
 *  search / onSearchChange(text)
 */
export default function QueueFiltersBar({
  dateFrom,
  dateTo,
  onDateChange,
  search,
  onSearchChange,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {/* one pill: both dates with an arrow in the middle */}
      <div className="flex h-10 items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4">
        <DateField id="queue-date-from" value={dateFrom} onChange={(v) => onDateChange?.({ dateFrom: v, dateTo })} />
        <ArrowRight size={14} className="shrink-0 text-slate-300" />
        <DateField id="queue-date-to" value={dateTo} onChange={(v) => onDateChange?.({ dateFrom, dateTo: v })} />
      </div>

      <div className="flex h-10 w-full items-center gap-2 rounded-full border border-slate-200 bg-white px-4 sm:w-[220px]">
        <Search size={15} className="shrink-0 text-slate-400" />
        <input
          value={search}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Search conversations"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-[#101010] outline-none placeholder:text-slate-400 md:text-[14px]"
        />
      </div>
    </div>
  );
}