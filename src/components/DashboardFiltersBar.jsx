import { ArrowRight, Calendar, Search } from "lucide-react";

const dateOverlay =
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

// Reads "YYYY-MM-DD" as a LOCAL date. new Date("2026-12-04") is read as UTC, which shows
// the previous day in timezones behind UTC.
function shortDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function DateField({ id, value, min, max, onChange }) {
  return (
    <div className="relative flex items-center gap-1.5">
      <Calendar size={13} className="shrink-0 text-[#0A6BFB]" />
      <span className="text-[12px] font-medium text-slate-700">{shortDate(value)}</span>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        // an empty value (the "Clear" button of the picker) is ignored, so the range never becomes blank
        onChange={(e) => e.target.value && onChange?.(e.target.value)}
        className={`absolute inset-0 h-full w-full cursor-pointer opacity-0 ${dateOverlay}`}
      />
    </div>
  );
}

/**
 * Filter row at the top of the dashboard: search (left), date range (far right).
 * The channel is picked in the header dropdown, so there is no channel chip here.
 * "From" can't go after "To", and "To" can't go after today.
 * The search filters only the Live Queue panel (by customer name / phone).
 */
export default function DashboardFiltersBar({ search, onSearchChange, dateFrom, dateTo, onDateChange }) {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      {/* Left: Search box */}
      <div className="flex h-[45px] w-full max-w-[415px] items-center gap-2 rounded-full border border-slate-200 bg-white px-3">
        <Search size={13} className="shrink-0 text-slate-400" />
        <input
          value={search}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Search queue (name / phone)"
          className="min-w-0 flex-1 bg-transparent text-[12px] text-slate-800 outline-none placeholder:text-slate-400"
        />
      </div>

      {/* Right: Calendar filter (far-right aligned) */}
      <div className="flex h-[45px] shrink-0 items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4">
        <DateField
          id="dash-date-from"
          value={dateFrom}
          max={dateTo}
          onChange={(v) => onDateChange?.({ dateFrom: v, dateTo })}
        />
        <ArrowRight size={13} className="shrink-0 text-slate-300" />
        <DateField
          id="dash-date-to"
          value={dateTo}
          min={dateFrom}
          max={todayISO()}
          onChange={(v) => onDateChange?.({ dateFrom, dateTo: v })}
        />
      </div>
    </div>
  );
}