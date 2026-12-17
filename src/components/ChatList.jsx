import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Search } from "lucide-react";
import Tag from "./Tag";
import { getAgentDispositions } from "../services/api";
import { DEFAULT_CHAT_FILTERS, fallbackDispositions, mapDispositions } from "../utils/agentWorkspace";

const tabs = ["Open", "Closed", "Follow Up"];
const SEARCH_FIELDS = ["Name", "Number", "Message", "Tag"];
const DATE_OPTIONS = ["Today", "Week", "Month", "Custom", "Disposition"];
const NO_DISPOSITION = "Select";

/* ---------- helpers ---------- */

// serverSide: Name / Number are already filtered by the API, so they always match here
function matchesSearch(chat, field, query, serverSide) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (serverSide && (field === "Name" || field === "Number")) return true;

  switch (field) {
    case "Name":
      return chat.name.toLowerCase().includes(q);
    case "Number": {
      const digits = q.replace(/\D/g, "");
      const phone = (chat.contact?.phone ?? "").replace(/\D/g, "");
      return digits ? phone.includes(digits) : false;
    }
    case "Message":
      return chat.preview.toLowerCase().includes(q);
    case "Tag":
      return chat.tags.some((t) => t.label.toLowerCase().includes(q));
    default:
      return true;
  }
}

/* ---------- small dropdown ---------- */

function Dropdown({ value, options, onChange, buttonClassName, menuAlign = "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div ref={ref} className="relative shrink-0">
      <button type="button" onClick={() => setOpen((v) => !v)} className={buttonClassName}>
        <span className="truncate">{value}</span>
        <ChevronDown size={12} className="shrink-0" />
      </button>

      {open && (
        <ul
          className={`absolute top-full z-30 mt-1 min-w-[130px] overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg ${
            menuAlign === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((opt) => (
            <li key={opt}>
              <button
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
              >
                {opt}
                {opt === value && <Check size={12} className="text-[#0A6BFB]" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- main component ---------- */

const dateInputClass =
  "h-[34px] w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none xl:bg-transparent";

/**
 *  onAddContact    : optional. When passed, a floating "+ Add Contact" button shows below xl (mobile).
 *  onFiltersChange : optional. When passed, the page gets
 *                    { searchField, query, dateFilter, fromDate, toDate, disposition, touched, dateTouched }
 *                    on every change and loads the date / disposition filters from the API.
 *                    Name / Number / Message / Tag search always runs here on the loaded chats.
 *                    touched stays false until the user changes a filter, so the tabs use the plain
 *                    inbox API until then. dateTouched stays false until the user picks a value
 *                    in the Date dropdown, so the default "Today" is not sent on its own.
 */
export default function ChatList({
  chats,
  activeId,
  onSelect,
  tab,
  onTabChange,
  onAddContact,
  onFiltersChange,
}) {
  const [query, setQuery] = useState(DEFAULT_CHAT_FILTERS.query);
  const [searchField, setSearchField] = useState(DEFAULT_CHAT_FILTERS.searchField);
  const [dateFilter, setDateFilter] = useState(DEFAULT_CHAT_FILTERS.dateFilter);
  const [fromDate, setFromDate] = useState(DEFAULT_CHAT_FILTERS.fromDate);
  const [toDate, setToDate] = useState(DEFAULT_CHAT_FILTERS.toDate);
  const [dispositionName, setDispositionName] = useState("");
  const [dispositionOptions, setDispositionOptions] = useState(fallbackDispositions);

  // Search (Name / Number / Message / Tag) is done here on the loaded chats, not by the API
  const serverSide = false;
  const filtersChangeRef = useRef(onFiltersChange);
  filtersChangeRef.current = onFiltersChange;
  const dispositionsLoadedRef = useRef(false);

  // Becomes true the first time the user changes any filter
  const touchedRef = useRef(false);
  const touch = (setter) => (value) => {
    touchedRef.current = true;
    setter(value);
  };

  // Becomes true the first time the user picks a value in the Date dropdown
  const dateTouchedRef = useRef(false);

  const dispositionCode = dispositionOptions.find((d) => d.name === dispositionName)?.code ?? "";

  // Load the dispositions once, the first time the "Disposition" filter is chosen
  useEffect(() => {
    if (dateFilter !== "Disposition" || dispositionsLoadedRef.current) return undefined;
    dispositionsLoadedRef.current = true;
    const controller = new AbortController();

    getAgentDispositions({ signal: controller.signal })
      .then((data) => {
        const list = mapDispositions(data);
        if (list.length > 0) setDispositionOptions(list);
      })
      .catch(() => {
        dispositionsLoadedRef.current = false; // try again next time; the fallback list stays
      });

    return () => controller.abort();
  }, [dateFilter]);

  // Tell the page whenever a filter changes
  useEffect(() => {
    filtersChangeRef.current?.({
      searchField,
      query,
      dateFilter,
      fromDate,
      toDate,
      disposition: dispositionCode,
      touched: touchedRef.current,
      dateTouched: dateTouchedRef.current,
    });
  }, [searchField, query, dateFilter, fromDate, toDate, dispositionCode]);

  const filtered = useMemo(
    () => chats.filter((c) => matchesSearch(c, searchField, query, serverSide)),
    [chats, searchField, query, serverSide]
  );

  return (
    // mobile: no white container (cards sit on the page background); xl: white rounded card as before
    <section className="flex h-full min-h-0 w-full flex-col p-3 xl:rounded-xl xl:bg-white">
      {/* Search + date */}
      <div className="flex gap-2">
        <div className="flex h-[38px] min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 xl:bg-transparent">
          <Search size={15} className="shrink-0 text-slate-400" />
          <input
            value={query}
            onChange={(e) => touch(setQuery)(e.target.value)}
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"
          />
          <Dropdown
            value={searchField}
            options={SEARCH_FIELDS}
            onChange={touch(setSearchField)}
            buttonClassName="flex h-6 items-center gap-1 rounded bg-slate-100 px-2 text-[11px] text-slate-600"
          />
        </div>

        <Dropdown
          value={dateFilter}
          options={DATE_OPTIONS}
          onChange={(opt) => {
            dateTouchedRef.current = true;
            touch(setDateFilter)(opt);
          }}
          buttonClassName="flex h-[38px] w-[104px] items-center justify-between gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 xl:bg-transparent"
        />
      </div>

      {/* "Custom" shows the From / To date inputs */}
      {dateFilter === "Custom" && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => touch(setFromDate)(e.target.value)}
            className={dateInputClass}
          />
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => touch(setToDate)(e.target.value)}
            className={dateInputClass}
          />
        </div>
      )}

      {/* "Disposition" shows the disposition dropdown */}
      {dateFilter === "Disposition" && (
        <div className="mt-2">
          <Dropdown
            value={dispositionName || NO_DISPOSITION}
            options={[NO_DISPOSITION, ...dispositionOptions.map((d) => d.name)]}
            onChange={(opt) => touch(setDispositionName)(opt === NO_DISPOSITION ? "" : opt)}
            menuAlign="left"
            buttonClassName="flex h-[34px] w-full items-center justify-between gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 xl:bg-transparent"
          />
        </div>
      )}

      {/* Tabs */}
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTabChange(t)}
            className={`h-[38px] rounded-lg text-xs font-medium transition ${
              tab === t
                ? "bg-[#0A6BFB] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Chats (extra bottom space on mobile so the floating button never covers the last card) */}
      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-16 [scrollbar-width:none] xl:pb-1 [&::-webkit-scrollbar]:hidden">
        {filtered.length === 0 && (
          <p className="mt-6 text-center text-xs text-slate-400">No chats found</p>
        )}

        {filtered.map((c) => {
          const active = c.id === activeId;
          const [day, time] = c.date.split(" ");
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(c.id)}
              className={`flex w-full cursor-pointer gap-3 rounded-lg border bg-white p-3 text-left shadow-[0_1px_6px_rgba(15,23,42,0.08)] transition hover:bg-slate-50 ${
                active ? "border-slate-100 border-l-[3px] border-l-[#0A6BFB]" : "border-slate-100"
              }`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                  active ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
                }`}
              >
                {c.initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13px] font-semibold text-slate-900">{c.name}</p>
                  <p className="shrink-0 whitespace-nowrap text-[10px] text-slate-400">
                    {day}
                    <span className="mx-1.5 text-slate-300">|</span>
                    {time}
                  </p>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <p className="min-w-0 flex-1 truncate text-xs text-slate-500">{c.preview}</p>
                  {/* unread messages of this chat (hidden on the chat that is open) */}
                  {!active && c.unread > 0 && (
                    <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-[#0A6BFB] px-1 text-[10px] font-bold leading-none text-white">
                      {c.unread > 99 ? "99+" : c.unread}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {c.tags.map((t) => (
                    <Tag key={t.label} {...t} />
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Floating "+ Add Contact" (mobile only) */}
      {onAddContact && (
        <button
          type="button"
          onClick={onAddContact}
          className="fixed bottom-4 right-4 z-30 flex h-11 items-center gap-2 rounded-xl bg-[#0A6BFB] px-4 text-sm font-medium text-white shadow-[0_4px_14px_rgba(10,107,251,0.4)] hover:bg-blue-700 xl:hidden"
        >
          <Plus size={16} />
          Add Contact
        </button>
      )}
    </section>
  );
}