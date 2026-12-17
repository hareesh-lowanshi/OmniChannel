import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe, MessageCircle, Search, X } from "lucide-react";
import { WORKFLOW_STATUSES } from "../utils/workflows";

const CHANNEL_ICONS = {
  WhatsApp: MessageCircle,
  "Website Widget": Globe,
};

const STATUS_DOTS = {
  published: "bg-green-500",
  draft: "bg-amber-500",
};

/* Dropdown filter: "Channel: All" button, the options open in a small menu */
function FilterDropdown({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  // close when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !wrapRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value) ?? options[0];
  const active = value !== "all";

  const pick = (optionValue) => {
    onChange(optionValue);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label} filter`}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-[12px] transition-colors ${
          active ? "border-blue-500 bg-blue-50/60" : "border-slate-200 bg-white hover:bg-slate-50"
        }`}
      >
        <span className="font-medium text-slate-400">{label}</span>
        <span className="flex items-center gap-1.5 font-semibold text-slate-800">
          {selected.Icon && <selected.Icon size={12} />}
          {selected.dot && <span className={`h-1.5 w-1.5 rounded-full ${selected.dot}`} />}
          {selected.label}
        </span>
        <ChevronDown size={14} className={`text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-full z-30 mt-1.5 min-w-[190px] overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
        >
          {options.map(({ value: optionValue, label: optionLabel, Icon, dot }) => {
            const isSelected = optionValue === value;
            return (
              <button
                key={optionValue}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => pick(optionValue)}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] transition-colors ${
                  isSelected ? "bg-slate-50 font-semibold text-slate-900" : "font-medium text-slate-600 hover:bg-slate-50"
                }`}
              >
                {Icon && <Icon size={13} className="shrink-0 text-slate-500" />}
                {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />}
                <span className="flex-1">{optionLabel}</span>
                {isSelected && <Check size={13} className="shrink-0 text-blue-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Search box + dropdown filters (Channel, Status) at the top of the workflows card.
 *  search / onSearch(text)
 *  channels             : channel names found in the data, e.g. ["WhatsApp", "Website Widget"]
 *  channel / onChannel  : "all" or one of the channel names
 *  status / onStatus    : "all" | "published" | "draft"
 */
export default function WorkflowsFilters({ search, onSearch, channels = [], channel, onChannel, status, onStatus }) {
  const channelOptions = [
    { value: "all", label: "All" },
    ...channels.map((c) => ({ value: c, label: c, Icon: CHANNEL_ICONS[c] })),
  ];

  const statusOptions = [
    { value: "all", label: "All" },
    ...WORKFLOW_STATUSES.map((s) => ({ value: s.value, label: s.label, dot: STATUS_DOTS[s.value] })),
  ];

  const hasFilters = search.trim() !== "" || channel !== "all" || status !== "all";

  const clearAll = () => {
    onSearch("");
    onChannel("all");
    onStatus("all");
  };

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3 md:px-5 md:py-4">
      {/* search */}
      <div className="relative w-full sm:w-[280px]">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search workflows..."
          aria-label="Search workflows"
          className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-8 text-[12px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={12} />
          </button>
        )}
      </div>

      <FilterDropdown label="Channel" options={channelOptions} value={channel} onChange={onChannel} />
      <FilterDropdown label="Status" options={statusOptions} value={status} onChange={onStatus} />

      {hasFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-500 transition-colors hover:text-slate-800 sm:ml-auto"
        >
          <X size={12} />
          Clear filters
        </button>
      )}
    </div>
  );
}