import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  PhoneIncoming,
  PhoneOutgoing,
  Search,
  Settings,
} from "lucide-react";
import {
  DIRECTIONS,
  OUTCOMES,
  REPORT_COLUMNS,
  SOURCES,
  formatDuration,
  formatWhen,
  outcomeLabel,
  sourceLabel,
} from "../utils/callReport";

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

const cellText = "text-[11px] font-normal leading-[150%] text-[#1F2937]";

/**
 * Read-only Call Report table: all data state lives in the page (filters, paging, selection).
 * Only the column visibility (gear menu) is kept here.
 *  rows          : rows of the CURRENT page
 *  total         : number of rows after filters
 *  selectedIds   : Set of checked ids (kept across pages)
 *  hasFilters    : true when any filter / search is on (shows "Clear filters")
 *  onExport      : Export CSV button
 */
export default function CallReportTable({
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
  hasFilters,
  onClearFilters,
  selectedIds,
  onToggleSelect,
  onToggleAll,
  onExport,
}) {
  const [hidden, setHidden] = useState(() => new Set());
  const [showCols, setShowCols] = useState(false);
  const colsMenuRef = useRef(null);

  // close the column menu on outside click / Escape
  useEffect(() => {
    if (!showCols) return;
    const onDown = (e) => {
      if (!colsMenuRef.current?.contains(e.target)) setShowCols(false);
    };
    const onKey = (e) => e.key === "Escape" && setShowCols(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [showCols]);

  const toggleColumn = (key) =>
    setHidden((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const allChecked = rows.length > 0 && rows.every((r) => selectedIds.has(r.id));

  /* ---------- filter inputs ---------- */

  const text = (name) => (
    <input
      value={filters[name]}
      onChange={(e) => onFilter(name, e.target.value)}
      placeholder="Filter"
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
      <input
        type="date"
        value={filters[name]}
        // "From" can't be after "To" and vice versa
        min={name === "to" ? filters.from || undefined : undefined}
        max={name === "from" ? filters.to || undefined : undefined}
        onChange={(e) => onFilter(name, e.target.value)}
        aria-label={label}
        className={dateInput}
      />
    </div>
  );

  /* ---------- columns (header, filter, cell) ---------- */

  const columns = [
    {
      key: "agent",
      width: "min-w-[120px]",
      filter: text("agent"),
      cell: (r) => <span className={cellText}>{r.agent || "—"}</span>,
    },
    {
      key: "caller",
      width: "min-w-[130px]",
      filter: text("caller"),
      cell: (r) =>
        r.name ? (
          <>
            <p className="text-[11px] font-semibold leading-[150%] text-[#1F2937]">{r.name}</p>
            <p className="text-[10px] font-normal leading-[150%] text-[#4B5563]">{r.number}</p>
          </>
        ) : (
          <p className="text-[11px] font-semibold leading-[150%] text-[#1F2937]">{r.number || "—"}</p>
        ),
    },
    {
      key: "extension",
      width: "min-w-[110px]",
      filter: text("extension"),
      cell: (r) => <span className={cellText}>{r.extension || "—"}</span>,
    },
    {
      key: "when",
      width: "min-w-[270px]",
      filter: (
        <div className="flex gap-1.5">
          {dateField("from", "From date")}
          {dateField("to", "To date")}
        </div>
      ),
      cell: (r) => <span className="whitespace-nowrap">{formatWhen(r.startedAt)}</span>,
    },
    { key: "ring", width: "min-w-[150px]", filter: range("ringMin", "ringMax"), cell: (r) => formatDuration(r.ringSec) },
    { key: "talk", width: "min-w-[150px]", filter: range("talkMin", "talkMax"), cell: (r) => formatDuration(r.talkSec) },
    {
      key: "outcome",
      width: "min-w-[110px]",
      filter: select("outcome", [["all", "All"], ...OUTCOMES.map((o) => [o.value, o.label])]),
      cell: (r) => (
        <span className={`whitespace-nowrap rounded px-2 py-0.5 text-[12px] font-semibold leading-[100%] ${outcomeStyle[r.outcome] ?? "bg-slate-100 text-slate-600"}`}>
          {outcomeLabel(r.outcome)}
        </span>
      ),
    },
    {
      key: "sip",
      width: "min-w-[100px]",
      filter: text("sip"),
      cell: (r) => <span className={cellText}>{r.sip || "—"}</span>,
    },
    {
      key: "source",
      width: "min-w-[110px]",
      filter: select("source", [["all", "All"], ...SOURCES.map((s) => [s.value, s.label])]),
      cell: (r) => <span className={cellText}>{sourceLabel(r.source)}</span>,
    },
    {
      key: "notes",
      width: "min-w-[110px]",
      filter: text("notes"),
      cell: (r) => <span className="block max-w-[160px] truncate text-slate-500">{r.notes || "—"}</span>,
    },
  ].map((c) => ({ ...c, label: REPORT_COLUMNS.find((rc) => rc.key === c.key)?.label }));

  const visible = columns.filter((c) => !hidden.has(c.key));

  return (
    <section className="w-full min-w-0 flex-1 rounded-xl border border-slate-200 bg-white shadow-[0_1px_6px_rgba(15,23,42,0.04)]">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3 md:px-5 md:py-4">
        {/* gear -> show / hide columns */}
        <div className="relative" ref={colsMenuRef}>
          <button
            type="button"
            onClick={() => setShowCols((s) => !s)}
            aria-haspopup="true"
            aria-expanded={showCols}
            aria-label="Show or hide columns"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <Settings size={17} />
          </button>

          {showCols && (
            <div className="absolute left-0 top-12 z-20 w-[200px] rounded-xl border border-slate-100 bg-white p-3 shadow-[0_8px_24px_rgba(15,23,42,0.14)]">
              <p className="px-2 pb-1 text-[12px] font-semibold text-slate-400">Columns</p>
              {REPORT_COLUMNS.map((c) => (
                <label key={c.key} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-slate-700 hover:bg-slate-50">
                  <input type="checkbox" checked={!hidden.has(c.key)} onChange={() => toggleColumn(c.key)} className="h-3.5 w-3.5 accent-[#0A6BFB]" />
                  {c.label}
                </label>
              ))}
            </div>
          )}
        </div>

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

        <span className="text-[12px] font-medium text-[#0A6BFB]">{selectedIds.size} Selected</span>

        {hasFilters && (
          <button type="button" onClick={onClearFilters} className="text-[12px] font-medium text-slate-500 hover:text-slate-800 hover:underline">
            Clear filters
          </button>
        )}

        <div className="ml-auto flex flex-wrap items-center gap-3 text-xs text-slate-500">
          {/* green Export button */}
          <button
            type="button"
            onClick={onExport}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0BC15A] px-4 text-[13px] font-semibold text-white hover:bg-[#09A84E] focus:outline-none focus:ring-2 focus:ring-[#0BC15A]/30"
          >
            <Download size={15} /> Export CSV
          </button>

          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Rows per page"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>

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
      <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <table className="w-full min-w-[1000px] border-collapse text-left text-[12px] text-slate-800">
          <thead>
            <tr className="text-[12px] font-semibold text-slate-900">
              <th className="w-12 px-5 py-4">
                <input type="checkbox" checked={allChecked} onChange={onToggleAll} aria-label="Select all rows on this page" className="h-3.5 w-3.5 accent-[#0A6BFB]" />
              </th>
              <th className="w-24 py-4" aria-label="Direction" />
              {visible.map((c) => (
                <th key={c.key} className="py-4 pr-4">{c.label}</th>
              ))}
            </tr>
            <tr className="border-b border-slate-200 align-middle">
              <th className="px-5 pb-4" />
              <th className="pb-4 pr-3 font-normal">
                {select("direction", [["all", "All"], ...DIRECTIONS.map((d) => [d.value, d.label])])}
              </th>
              {visible.map((c) => (
                <th key={c.key} className={`${c.width} pb-4 pr-4 font-normal`}>{c.filter}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={visible.length + 2} className="py-14 text-center text-xs text-slate-400">
                  {hasFilters ? "No calls match these filters. Clear a filter to see more." : "No calls yet."}
                </td>
              </tr>
            )}

            {rows.map((r) => {
              const DirIcon = r.direction === "inbound" ? PhoneIncoming : PhoneOutgoing;
              const checked = selectedIds.has(r.id);
              return (
                <tr
                  key={r.id}
                  onClick={() => onToggleSelect(r.id)}
                  aria-selected={checked}
                  className={`h-[58px] cursor-pointer border-b border-slate-100 ${checked ? "bg-[#EEF4FD]" : "hover:bg-slate-50"}`}
                >
                  <td className="px-5" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={checked} onChange={() => onToggleSelect(r.id)} aria-label={`Select call with ${r.name || r.number}`} className="h-3.5 w-3.5 accent-[#0A6BFB]" />
                  </td>
                  <td>
                    <DirIcon size={15} className="text-slate-700" aria-label={r.direction} />
                  </td>
                  {visible.map((c) => (
                    <td key={c.key} className="pr-4">{c.cell(r)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}