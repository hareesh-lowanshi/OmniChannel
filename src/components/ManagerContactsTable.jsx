import { useMemo, useState } from "react";
import { Mail, MessageCircle, MessageSquare, MoreHorizontal, Phone, Search, SlidersHorizontal, Sparkles, Table2, Upload } from "lucide-react";

const types = {
  livechat: { label: "LIVE CHAT", Icon: MessageSquare, cls: "text-slate-500" },
  mail: { label: "Mail", Icon: Mail, cls: "text-slate-500" },
  whatsapp: { label: "Whatsapp", Icon: MessageCircle, cls: "text-green-500" },
  call: { label: "Call", Icon: Phone, cls: "text-blue-600" },
};

const gridCols =
  "grid grid-cols-[28px_64px_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,1.6fr)_60px] items-center gap-3 px-4";
const checkbox = "h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#0A6BFB]";
const hideScroll = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/**
 * Manager ki "Import Visitors" table (agent wali se alag: file chooser ki jagah
 * seedha "Import" button, aur aakhri column mein "..." row-menu).
 *
 *  contacts, loading
 *  onSelect(contact) : row click / "..." click par chalta hai (right side "Select Customer" ke liye)
 *  selectedId
 *  onImport()          : "Import" button
 *  onRowMenu(contact)  : "..." button
 */
export default function ManagerContactsTable({ contacts, loading, selectedId, onSelect, onImport, onRowMenu }) {
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter((c) =>
      [c.visitor, c.phone, c.email, c.lastMessage].some((v) => v.toLowerCase().includes(q))
    );
  }, [contacts, search]);

  return (
    <section className="flex min-w-0 flex-none flex-col rounded-xl bg-white shadow-[0_1px_6px_rgba(15,23,42,0.06)] lg:max-h-full lg:flex-1">
      {/* toolbar */}
      <div className="flex shrink-0 flex-wrap items-center gap-3 px-3 py-3 md:px-4">
        <div className="flex items-center gap-2 whitespace-nowrap text-[13px] font-medium text-slate-800">
          <Table2 size={15} className="text-slate-600" />
          Import Visitors
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 md:ml-auto md:w-auto md:flex-nowrap md:gap-3">
          <div className="flex h-8 w-full items-center gap-2 rounded-lg bg-slate-100 px-2.5 md:w-[190px]">
            <Search size={13} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </div>

          <span className="hidden h-5 w-px bg-slate-200 md:block" />

          <button
            type="button"
            onClick={onImport}
            className="flex h-8 items-center gap-1.5 rounded-md bg-[#0A6BFB] px-3.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            <Upload size={13} /> Import
          </button>

          <button type="button" className="flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs text-slate-700">
            <SlidersHorizontal size={13} /> Filter
          </button>
        </div>
      </div>

      {/* head + body: mobile pe left-right scroll */}
      <div className={`flex min-h-0 flex-1 flex-col overflow-x-auto ${hideScroll}`}>
        <div className="flex min-h-0 min-w-[860px] flex-1 flex-col">
          {/* head */}
          <div className={`${gridCols} h-10 shrink-0 border-y border-slate-100 bg-slate-50/60 text-[11px] text-slate-500`}>
            <input type="checkbox" className={checkbox} disabled />
            <span>Visitor</span>
            <span>Phone</span>
            <span>Message Type</span>
            <span>Email</span>
            <span>Last Activity</span>
            <span>Last Message</span>
            <span className="text-center">Action</span>
          </div>

          {/* body */}
          <div className={`min-h-0 flex-1 overflow-y-auto max-h-[60vh] lg:max-h-none ${hideScroll}`}>
            {loading && <p className="px-4 py-8 text-center text-xs text-slate-400">Loading...</p>}
            {!loading && rows.length === 0 && (
              <p className="px-4 py-8 text-center text-xs text-slate-400">No contacts found</p>
            )}

            {rows.map((c) => {
              const t = types[c.messageType] ?? types.livechat;
              const active = c.id === selectedId;
              return (
                <div
                  key={c.id}
                  onClick={() => onSelect?.(c)}
                  className={`${gridCols} h-[52px] cursor-pointer border-b border-slate-100 text-xs text-slate-800 transition ${
                    active ? "bg-blue-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <input type="checkbox" className={checkbox} onClick={(e) => e.stopPropagation()} readOnly />
                  <span className="font-semibold">{c.visitor}</span>
                  <span className="truncate">{c.phone}</span>
                  <span className={`flex items-center gap-1.5 text-[11px] ${t.cls}`}>
                    <t.Icon size={13} className="shrink-0" />
                    <span className="truncate text-slate-600">{t.label}</span>
                  </span>
                  <span className="truncate">{c.email}</span>
                  <span className="truncate">{c.lastActivity}</span>
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Sparkles size={13} className="shrink-0 text-indigo-500" />
                    <span className="truncate">{c.lastMessage}</span>
                  </span>
                  <span className="flex justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRowMenu?.(c);
                        onSelect?.(c);
                      }}
                      aria-label="More options"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                    >
                      <MoreHorizontal size={15} />
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}