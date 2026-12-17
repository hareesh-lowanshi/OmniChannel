import { ChevronsUpDown, Search } from "lucide-react";

const ALL_STATUS = [{ value: "", label: "All Status" }];

/**
 * Filter row component for the Email Templates page.
 */
export default function EmailTemplatesFilters({
  value,
  onChange,
  onSearch,
  statusOptions = ALL_STATUS,
  busy = false,
}) {
  const set = (patch) => onChange?.({ ...value, ...patch });

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5">
      <div className="relative w-full sm:w-[420px]">
        <Search
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9BB5]"
        />
        <input
          type="search"
          aria-label="Search templates"
          value={value.search}
          onChange={(e) => set({ search: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && onSearch?.()}
          placeholder="Search templates"
          className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-[13px] text-slate-800 placeholder:text-[#8A9BB5] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="flex w-full items-center gap-2.5 sm:w-auto">
        <div className="relative flex-1 sm:w-[190px] sm:flex-none">
          <select
            aria-label="Status"
            value={value.status}
            onChange={(e) => set({ status: e.target.value })}
            className="h-11 w-full appearance-none rounded-[10px] border border-slate-200 bg-slate-50 pl-4 pr-10 text-[14px] font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronsUpDown
            size={14}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
        </div>

        <button
          type="button"
          onClick={onSearch}
          disabled={busy}
          className="h-11 shrink-0 rounded-[10px] bg-[#0A6BFB] px-6 text-[14px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          Search
        </button>
      </div>
    </div>
  );
}