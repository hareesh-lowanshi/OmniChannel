import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { OUTCOMES, formatDuration, formatWhen, outcomeLabel } from "../utils/calls";

const PAGE_SIZES = [10, 20, 50, 100];

const filterInput =
  "h-8 w-full min-w-0 rounded-md border border-[#D4D7E3] bg-white px-2 text-[11px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30";

// date filter: blue calendar icon on the left, the whole field opens the picker
const dateInput =
  "h-8 w-full min-w-0 rounded-md border border-slate-200 bg-slate-50 pl-7 pr-2 text-[11px] text-slate-800 " +
  "focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 " +
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

const outcomeStyle = {
  in_progress: "bg-blue-50 text-blue-600",
  answered: "bg-green-50 text-[#067647]",
  missed: "bg-red-50 text-red-600",
  declined: "bg-orange-50 text-orange-600",
  failed: "bg-rose-50 text-rose-700",
  cancelled: "bg-slate-100 text-slate-600",
};

const pagerBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 " +
  "hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white";

/**
 * Presentational table: all state lives in the page (filters, paging, selection).
 *  rows            : rows of the CURRENT page
 *  total           : number of rows after filters (for "1 - 20 of 21")
 *  filters/onFilter(name, value)
 *  selectedIds     : Set of checked ids,  activeId : row opened in the Wrap-up panel
 */
export default function CallsTable({
  rows,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  search,
  onSearch,
  filters,
  onFilter,
  selectedIds,
  onToggleSelect,
  onToggleAll,
  activeId,
  onRowClick,
  onCall,
}) {
  const [showRows, setShowRows] = useState(false);
  const rowsMenuRef = useRef(null);

  // close the "Rows per page" popover on outside click / Escape
  useEffect(() => {
    if (!showRows) return;
    const onDown = (e) => {
      if (!rowsMenuRef.current?.contains(e.target)) setShowRows(false);
    };
    const onKey = (e) => e.key === "Escape" && setShowRows(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [showRows]);

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const allChecked = rows.length > 0 && rows.every((r) => selectedIds.has(r.id));

  const text = (name, placeholder = "Filter") => (
    <input
      value={filters[name]}
      onChange={(e) => onFilter(name, e.target.value)}
      placeholder={placeholder}
      aria-label={`${name} filter`}
      className={filterInput}
    />
  );

  const range = (minKey, maxKey) => (
    <div className="flex gap-1.5">
      <input type="number" min="0" value={filters[minKey]} onChange={(e) => onFilter(minKey, e.target.value)} placeholder="Min" aria-label={`${minKey} filter`} className={filterInput} />
      <input type="number" min="0" value={filters[maxKey]} onChange={(e) => onFilter(maxKey, e.target.value)} placeholder="Max" aria-label={`${maxKey} filter`} className={filterInput} />
    </div>
  );

  const select = (name, options) => (
    <select value={filters[name]} onChange={(e) => onFilter(name, e.target.value)} aria-label={`${name} filter`} className={filterInput}>
      {options.map(([v, l]) => (
        <option key={v} value={v}>{l}</option>
      ))}
    </select>
  );

  const dateField = (name, label) => (
    <div className="relative min-w-0 flex-1">
      <Calendar size={13} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
      <input type="date" value={filters[name]} onChange={(e) => onFilter(name, e.target.value)} aria-label={label} className={dateInput} />
    </div>
  );

  return (
    <section className="w-full min-w-0 flex-1 rounded-xl border border-slate-200 bg-white shadow-[0_1px_6px_rgba(15,23,42,0.04)]">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3 md:px-5 md:py-4">
        <div className="relative min-w-[180px] flex-1 md:max-w-[258px]">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search"
            aria-label="Search calls"
            className="h-10 w-full rounded-lg border border-[#D4D7E3] bg-white pl-9 pr-3 text-[13px] placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="ml-auto flex items-center gap-3 text-xs text-slate-500">
          {/* Filter button -> Rows per page */}
          <div className="relative" ref={rowsMenuRef}>
            <button
              type="button"
              onClick={() => setShowRows((s) => !s)}
              aria-haspopup="listbox"
              aria-expanded={showRows}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
            >
              <SlidersHorizontal size={15} /> Filter
            </button>

            {showRows && (
              <div role="listbox" aria-label="Rows per page" className="absolute right-0 top-12 z-20 w-[200px] rounded-xl border border-slate-100 bg-white p-3 shadow-[0_8px_24px_rgba(15,23,42,0.14)]">
                <p className="px-2 pb-1 text-[12px] font-semibold text-slate-400">Rows per page</p>
                {PAGE_SIZES.map((n) => {
                  const on = n === pageSize;
                  return (
                    <button
                      key={n}
                      type="button"
                      role="option"
                      aria-selected={on}
                      onClick={() => {
                        onPageSizeChange(n);
                        setShowRows(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-[14px] hover:bg-slate-50 ${
                        on ? "font-semibold text-[#0A6BFB]" : "text-slate-700"
                      }`}
                    >
                      {n}
                      {on && <Check size={15} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <span className="whitespace-nowrap">{from} - {to} of {total}</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page" className={pagerBtn}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= pages} aria-label="Next page" className={pagerBtn}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* table (scrolls sideways on small screens) */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse text-left text-[12px] text-slate-800">
          <thead>
            <tr className="text-[12px] font-semibold text-slate-900">
              <th className="w-12 px-5 py-4">
                <input type="checkbox" checked={allChecked} onChange={onToggleAll} aria-label="Select all rows on this page" className="h-3.5 w-3.5 accent-[#0A6BFB]" />
              </th>
              <th className="w-24 py-4" aria-label="Direction" />
              <th className="py-4 pr-4">Caller</th>
              <th className="py-4 pr-4">Extension</th>
              <th className="py-4 pr-4">When</th>
              <th className="py-4 pr-4">Ring (s)</th>
              <th className="py-4 pr-4">Talk (s)</th>
              <th className="py-4 pr-4">Outcome</th>
              <th className="py-4 pr-4">Notes</th>
              <th className="w-24 py-4 pr-4" aria-label="Actions" />
            </tr>
            <tr className="border-b border-slate-200 align-middle">
              <th className="px-5 pb-4" />
              <th className="pb-4 pr-3 font-normal">{select("direction", [["all", "All"], ["inbound", "Inbound"], ["outbound", "Outbound"]])}</th>
              <th className="min-w-[130px] pb-4 pr-4 font-normal">{text("caller")}</th>
              <th className="min-w-[110px] pb-4 pr-4 font-normal">{text("extension")}</th>
              <th className="min-w-[270px] pb-4 pr-4 font-normal">
                <div className="flex gap-1.5">
                  {dateField("from", "From date")}
                  {dateField("to", "To date")}
                </div>
              </th>
              <th className="min-w-[150px] pb-4 pr-4 font-normal">{range("ringMin", "ringMax")}</th>
              <th className="min-w-[150px] pb-4 pr-4 font-normal">{range("talkMin", "talkMax")}</th>
              <th className="min-w-[110px] pb-4 pr-4 font-normal">
                {select("outcome", [["all", "All"], ...OUTCOMES.map((o) => [o.value, o.label])])}
              </th>
              <th className="min-w-[110px] pb-4 pr-4 font-normal">{text("notes")}</th>
              <th className="pb-4 pr-4" />
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={10} className="py-14 text-center text-xs text-slate-400">
                  No calls match these filters. Clear a filter to see more.
                </td>
              </tr>
            )}

            {rows.map((r) => {
              const active = r.id === activeId;
              const DirIcon = r.direction === "inbound" ? PhoneIncoming : PhoneOutgoing;
              return (
                <tr
                  key={r.id}
                  onClick={() => onRowClick(r)}
                  aria-selected={active}
                  className={`h-[58px] cursor-pointer border-b border-slate-100 ${
                    active ? "bg-[#EEF4FD]" : "hover:bg-slate-50"
                  }`}
                >
                  <td className="px-5" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={selectedIds.has(r.id)} onChange={() => onToggleSelect(r.id)} aria-label={`Select call with ${r.name || r.number}`} className="h-3.5 w-3.5 accent-[#0A6BFB]" />
                  </td>
                  <td>
                    <DirIcon size={15} className="text-slate-700" aria-label={r.direction} />
                  </td>
                  <td className="pr-4">
                    {r.name ? (
                      <>
                        <p className="text-[11px] font-semibold leading-[150%] text-[#1F2937]">{r.name}</p>
                        <p className="text-[10px] font-normal leading-[150%] text-[#4B5563]">{r.number}</p>
                      </>
                    ) : (
                      <p className="text-[11px] font-semibold leading-[150%] text-[#1F2937]">{r.number}</p>
                    )}
                  </td>
                  <td className="pr-4 text-[11px] font-normal leading-[150%] text-[#1F2937]">{r.extension}</td>
                  <td className="whitespace-nowrap pr-4">{formatWhen(r.startedAt)}</td>
                  <td className="pr-4">{formatDuration(r.ringSec)}</td>
                  <td className="pr-4">{formatDuration(r.talkSec)}</td>
                  <td className="pr-4">
                    <span className={`whitespace-nowrap rounded px-2 py-0.5 text-[12px] font-semibold leading-[100%] ${outcomeStyle[r.outcome] ?? "bg-slate-100 text-slate-600"}`}>
                      {outcomeLabel(r.outcome)}
                    </span>
                  </td>
                  <td className="max-w-[160px] truncate pr-4 text-slate-500">{r.notes || "—"}</td>
                  <td className="pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => onCall?.(r)}
                      className="inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-medium text-slate-800 hover:bg-slate-50"
                    >
                      <Phone size={11} /> Call
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}