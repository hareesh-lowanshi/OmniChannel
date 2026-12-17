import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  Search,
  SlidersHorizontal,
  Sparkles,
  Table2,
  User,
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import CallWidget from "../../components/CallWidget";

// Icons from the assets folder (rename the files here if you rename them)
import whatsappIcon from "../../assets/whatsapp.png";
import livechatIcon from "../../assets/livechat.png";
import callIcon from "../../assets/call.png";

import { createConversation, getVisitors, importVisitors, updateVisitor } from "../../services/api";
import { mapContacts, toCreatePayload, toUpdatePayload } from "../../utils/contacts";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const DEFAULT_PAGE_SIZE = 20;
const SEARCH_DELAY_MS = 400;

const headerData = {
  title: "Contacts",
  subtitle: "Manage contacts and visitor conversations",
  user: { initials: "JD", name: "John Doe", email: "john.doe@foentricks.com" },
};

/* ------------------------------ UI helpers ------------------------------ */
// `img` = icon from the assets folder, `Icon` = lucide icon (used when there is no image)
const types = {
  livechat: { label: "LIVE CHAT", chip: "Live Chat", img: livechatIcon },
  mail: { label: "Mail", chip: "Mail", Icon: Mail, cls: "text-slate-500" },
  whatsapp: { label: "Whatsapp", chip: "WhatsApp", img: whatsappIcon },
  call: { label: "Call", chip: "Call", img: callIcon },
};

const gridCols =
  "grid grid-cols-[28px_minmax(0,1.2fr)_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.6fr)] items-center gap-3 px-4";
const checkbox = "h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#0A6BFB]";
const hideScroll = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const inputClass =
  "h-[38px] w-full rounded-xl border border-slate-200 bg-white px-3 text-[14px] font-medium leading-5 text-[#0A0A0A] " +
  "placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";
const labelClass = "mb-1 block text-[12px] font-normal leading-[22px] text-[#4A5565]";
const pagerBtn =
  "flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

// "Xavier Sr😈" -> "XA" (letters and digits only); "#" when there is nothing to show
const getInitials = (name = "") =>
  name.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase() || "#";

/* ------------------------------ Details panel ------------------------------ */
function ContactDetails({ contact, onSave }) {
  const [form, setForm] = useState({
    name: contact.name ?? "",
    phone: contact.phone ?? "",
    email: contact.email ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const panelRef = useRef(null);

  // On mobile/tablet the panel sits below the table, so bring it into view when a contact is selected
  useEffect(() => {
    if (window.innerWidth < 1024) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleChange = (e) => {
    setError("");
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  // If onSave throws, the error message is shown in the panel
  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await onSave(form);
    } catch (err) {
      setError(err?.message || "Could not save the details. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const d = contact.detail ?? {};
  const info = [
    ["Last Activity", d.lastActivity],
    ["Message Type", d.messageType],
    ["Conversation ID", d.conversationId],
    ["Last Message", d.lastMessage],
  ];

  return (
    <aside
      ref={panelRef}
      className={`w-full min-w-0 max-w-full shrink-0 overflow-y-auto rounded-2xl bg-white p-4 shadow-[0_1px_6px_rgba(15,23,42,0.06)] md:p-5 lg:max-h-full lg:w-[357px] lg:self-start ${hideScroll}`}
    >
      {/* top: avatar, phone/name, channel chip */}
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[14px] font-semibold text-[#0A6BFB]">
          {getInitials(contact.name || contact.phone)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-medium leading-5 tracking-[-0.006em] text-[#0A0A0A] md:text-[18px]">
            {contact.name || contact.phone}
          </p>
          <p className="mt-1.5 truncate text-[14px] font-normal leading-none tracking-[-0.006em] text-[#6E7C87]">
            {contact.phone}
          </p>
        </div>
        <span className="shrink-0 rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-[11px] text-slate-600">
          {(types[contact.messageType] ?? types.livechat).chip}
        </span>
      </div>

      {/* form */}
      <div className="mt-5 space-y-3">
        <div>
          <label htmlFor="c-name" className={labelClass}>Name</label>
          <input id="c-name" name="name" value={form.name} onChange={handleChange} placeholder="Enter your name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="c-phone" className={labelClass}>Phone</label>
          <input id="c-phone" name="phone" value={form.phone} onChange={handleChange} placeholder="Enter your phone number" className={inputClass} />
        </div>
        <div>
          <label htmlFor="c-email" className={labelClass}>Email</label>
          <input id="c-email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="Enter your email" className={inputClass} />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs text-red-500">
          {error}
        </p>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="h-9 w-full rounded-xl bg-gradient-to-b from-[#3B8BFF] to-[#0A6BFB] px-5 text-[14px] font-medium text-white shadow-[0_2px_6px_rgba(10,107,251,0.3)] hover:opacity-95 disabled:opacity-60 sm:w-auto"
        >
          {saving ? "Saving..." : "Save Details"}
        </button>
      </div>

      {/* info box: label on the left, value on the right */}
      <div className="mt-5 divide-y divide-slate-200/60 rounded-xl bg-[#F7F7F7] px-3">
        {info.map(([label, value]) => (
          <div key={label} className="flex min-h-[36px] items-center justify-between gap-4 py-2">
            <p className="shrink-0 text-[12.25px] font-normal leading-[17.5px] tracking-[-0.02px] text-[#6A7282]">
              {label}
            </p>
            <p className="min-w-0 break-words text-right text-[12.25px] font-medium leading-[17.5px] tracking-[-0.02px] text-[#0A0A0A]">
              {value ?? "—"}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}

/* ------------------------------ Empty state (nothing selected) ------------------------------ */
function EmptyDetails() {
  return (
    <aside className="hidden min-h-[280px] w-full shrink-0 flex-col items-center justify-center rounded-2xl bg-white p-6 text-center shadow-[0_1px_6px_rgba(15,23,42,0.06)] lg:flex lg:w-[357px] lg:self-start">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#0A6BFB]">
        <User size={20} />
      </span>
      <p className="mt-3 text-sm font-semibold text-slate-900">Select a customer</p>
      <p className="mt-1 max-w-[260px] text-xs text-slate-500">
        Click a row in the contacts table to view customer details here.
      </p>
    </aside>
  );
}

/* ------------------------------ Table ------------------------------ */
function ContactsTable({
  contacts,
  loading,
  error,
  onRetry,
  selectedId,
  onSelect,
  onUpload,
  search,
  onSearchChange,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}) {
  const [checked, setChecked] = useState(() => new Set());
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  // Filter dropdown (rows per page)
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef(null);

  // Close the dropdown when the user clicks outside of it
  useEffect(() => {
    const close = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // The checkbox selection belongs to one page, so clear it when the page or page size changes
  useEffect(() => {
    setChecked(new Set());
  }, [page, pageSize]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = total === 0 ? 0 : (page - 1) * pageSize + contacts.length;

  const allChecked = contacts.length > 0 && contacts.every((r) => checked.has(r.id));
  const toggleAll = () => setChecked(allChecked ? new Set() : new Set(contacts.map((r) => r.id)));
  const toggleOne = (id) =>
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  // onUpload never throws; it returns true on success
  const upload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    const ok = await onUpload(file);
    setUploading(false);
    if (ok) {
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <section className="flex w-full min-w-0 max-w-full flex-none flex-col rounded-xl bg-white shadow-[0_1px_6px_rgba(15,23,42,0.06)] lg:h-full lg:min-h-0 lg:flex-1">
      {/* toolbar: wraps on mobile */}
      <div className="flex shrink-0 flex-wrap items-center gap-3 px-3 py-3 md:px-4">
        <div className="flex items-center gap-2 whitespace-nowrap text-[13px] font-medium leading-[1.4] text-[#0A0D14]">
          <Table2 size={15} className="text-slate-600" />
          Import Visitors
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 md:ml-auto md:w-auto md:flex-nowrap md:gap-3">
          <div className="flex h-8 w-full items-center gap-2 rounded-lg bg-slate-100 px-2.5 md:w-[170px]">
            <Search size={13} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </div>

          <span className="hidden h-5 w-px bg-slate-200 md:block" />

          <span className="min-w-0 flex-1 truncate text-xs text-slate-700 md:max-w-[140px] md:flex-none">
            {file ? file.name : "No File Choose"}
          </span>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <button type="button" onClick={() => fileRef.current?.click()} className="h-8 shrink-0 rounded-md bg-black px-4 text-xs font-medium text-white">
            Browse
          </button>
          <button
            type="button"
            onClick={upload}
            disabled={!file || uploading}
            className="h-8 shrink-0 rounded-md bg-[#0A6BFB] px-4 text-[11px] font-medium leading-5 text-white disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>

          <span className="hidden h-5 w-px bg-slate-200 md:block" />

          {/* Filter: rows per page (10 / 20 / 50 / 100) */}
          <div ref={filterRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={filterOpen}
              className="flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs text-slate-700 hover:bg-slate-50"
            >
              <SlidersHorizontal size={13} /> Filter
            </button>

            {filterOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                <p className="px-3 py-1.5 text-[11px] font-medium text-slate-400">Rows per page</p>
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      onPageSizeChange(n);
                      setFilterOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3 py-1.5 text-xs hover:bg-slate-50 ${
                      n === pageSize ? "font-semibold text-[#0A6BFB]" : "text-slate-700"
                    }`}
                  >
                    {n}
                    {n === pageSize && <Check size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mx-3 mb-3 flex shrink-0 items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600 md:mx-4"
        >
          <span>{error}</span>
          <button type="button" onClick={onRetry} className="font-semibold hover:underline">
            Retry
          </button>
        </div>
      )}

      {/* range + prev/next */}
      <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-100 px-3 py-2.5 md:px-4">
        <span className="text-xs text-slate-600">
          {from} - {to} of {total}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className={pagerBtn}
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            className={pagerBtn}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* head + body: scrolls left-right on mobile */}
      <div className={`flex min-h-0 flex-1 flex-col overflow-x-auto ${hideScroll}`}>
        <div className="flex min-h-0 min-w-[900px] flex-1 flex-col">
          {/* head */}
          <div
            className={`${gridCols} h-10 shrink-0 border-y border-slate-100 bg-slate-50/60 text-[11px] font-medium leading-[1.4] text-[#868C98]`}
          >
            <input type="checkbox" className={checkbox} checked={allChecked} onChange={toggleAll} />
            <span>Visitor</span>
            <span>Phone</span>
            <span>Message Type</span>
            <span>Email</span>
            <span>Last Activity</span>
            <span>Last Message</span>
          </div>

          {/* body */}
          <div className={`max-h-[60vh] min-h-0 flex-1 overflow-y-auto lg:max-h-none ${hideScroll}`}>
            {loading && <p className="px-4 py-8 text-center text-xs text-slate-400">Loading...</p>}
            {!loading && contacts.length === 0 && (
              <p className="px-4 py-8 text-center text-xs text-slate-400">No contacts found</p>
            )}

            {!loading &&
              contacts.map((c) => {
                const t = types[c.messageType] ?? types.livechat;
                const active = c.id === selectedId;
                return (
                  <div
                    key={c.id}
                    onClick={() => onSelect(c.id)}
                    className={`${gridCols} h-[52px] cursor-pointer border-b border-slate-100 text-xs font-medium leading-[1.4] text-[#0A0D14] transition ${
                      active ? "bg-blue-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className={checkbox}
                      checked={checked.has(c.id)}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggleOne(c.id)}
                    />
                    <span className="truncate font-semibold">{c.name || "—"}</span>
                    <span className="truncate">{c.phone}</span>
                    <span className="flex items-center gap-1.5">
                      {t.img ? (
                        <img src={t.img} alt="" className="h-[14px] w-[14px] shrink-0" />
                      ) : (
                        <t.Icon size={14} className={`shrink-0 ${t.cls}`} />
                      )}
                      <span className="truncate text-[11px] tracking-[0.01em] text-[#525866]">{t.label}</span>
                    </span>
                    <span className="truncate">{c.email || "—"}</span>
                    <span className="truncate">{c.lastActivity}</span>
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Sparkles size={13} className="shrink-0 text-indigo-500" />
                      <span className="truncate text-[11px]">{c.lastMessage || "—"}</span>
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

/* ------------------------------ Page ------------------------------ */
export default function Contacts() {
  const [showNavDrawer, setShowNavDrawer] = useState(false);

  const [contacts, setContacts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState(""); // what the user types
  const [query, setQuery] = useState(""); // debounced search that is sent to the API
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  // Wait for the user to stop typing before calling the API; a new search starts at page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetches the current page; never throws (errors go to the banner).
  // Keeps the current selection if it is still in the list, otherwise clears it.
  const load = useCallback(
    async ({ silent = false, signal } = {}) => {
      if (!silent) setLoading(true);
      try {
        const res = await getVisitors({ page, limit: pageSize, search: query, signal });
        if (signal?.aborted) return;
        const list = mapContacts(res.data);
        setContacts(list);
        setTotal(res.total ?? list.length);
        setSelectedId((prev) => (list.some((c) => c.id === prev) ? prev : null));
        setError("");
      } catch (e) {
        if (signal?.aborted) return;
        setError(e.message || "Something went wrong.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, pageSize, query]
  );

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    return () => controller.abort();
  }, [load]);

  const selected = contacts.find((c) => c.id === selectedId);

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setPage(1);
  };

  // The details panel and the Add Contact modal show the error themselves if these throw.
  const handleSave = async (form) => {
    await updateVisitor(toUpdatePayload(selectedId, form));
    toast.success("Contact updated successfully.");
    await load({ silent: true });
  };

  const handleAddContact = async (form) => {
    await createConversation(toCreatePayload(form));
    toast.success("Contact added successfully.");
    await load({ silent: true });
  };

  // Never throws: shows a toast on failure and returns whether the import worked
  const handleUpload = async (file) => {
    try {
      await importVisitors(file);
      toast.success("Visitors imported successfully.");
      await load({ silent: true });
      return true;
    } catch (e) {
      toast.error(e.message || "Could not import the file. Please try again.");
      return false;
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB] font-sans">
      {/* mobile: no outer padding/gap; desktop (md+): p-3 gap-3 */}
      <div className="flex h-full w-full md:gap-3 md:p-3">
        {/* Sidebar is shown on desktop only; hidden on mobile */}
        <div className="hidden h-full md:block">
          <Sidebar />
        </div>

        {/* header + content in one rounded card */}
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            mobileVariant="agent"
            onAddContact={handleAddContact}
            onOpenMobileNav={() => setShowNavDrawer(true)}
          />

          {/* mobile/tablet: table and details stacked (page scrolls); lg+: side by side, table scrolls inside.
              pb-24 below lg keeps the last rows clear of the floating call button. */}
          <main
            className={`flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden p-3 pb-24 md:p-4 md:pb-24 lg:flex-row lg:gap-4 lg:overflow-hidden lg:pb-4 ${hideScroll}`}
          >
            <ContactsTable
              contacts={contacts}
              loading={loading}
              error={error}
              onRetry={() => load()}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onUpload={handleUpload}
              search={search}
              onSearchChange={setSearch}
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onPageSizeChange={handlePageSizeChange}
            />
            {selected ? (
              <ContactDetails key={selected.id} contact={selected} onSave={handleSave} />
            ) : (
              <EmptyDetails />
            )}
          </main>
        </div>
      </div>

      <CallWidget />
      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}