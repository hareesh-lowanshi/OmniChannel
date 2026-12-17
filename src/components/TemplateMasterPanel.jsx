import { useMemo, useState } from "react";
import { ChevronsUpDown, Search } from "lucide-react";

const fieldBase =
  "h-10 rounded-lg border border-slate-200 bg-slate-50 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

const statusStyle = {
  approved: "border-green-500 text-green-600",
  pending: "border-amber-400 text-amber-600",
  rejected: "border-red-400 text-red-500",
};

export default function TemplateMasterPanel({ templates, selectedId, onSelect, loading = false }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Approved");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      const matchStatus = status === "All" || t.status === status.toLowerCase();
      const matchSearch = !q || t.name.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [templates, search, status]);

  return (
    <section className="flex h-[420px] w-full shrink-0 flex-col rounded-xl bg-white p-4 lg:h-full lg:w-[32%] lg:min-w-[300px] lg:max-w-[413px]">
      <h2 className="text-[15px] font-semibold text-slate-900">Template Master</h2>

      <div className="mt-3 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Template.."
            className={`${fieldBase} w-full pl-8 pr-2`}
          />
        </div>
        <div className="relative w-[112px] shrink-0">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`${fieldBase} w-full appearance-none pl-3 pr-7`}
          >
            <option>All</option>
            <option>Approved</option>
            <option>Pending</option>
            <option>Rejected</option>
          </select>
          <ChevronsUpDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
        </div>
      </div>

      <div className="mt-3 min-h-0 flex-1 space-y-2.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {loading && <p className="py-8 text-center text-xs text-slate-400">Loading...</p>}
        {!loading && rows.length === 0 && <p className="py-8 text-center text-xs text-slate-400">No templates found</p>}

        {rows.map((t) => {
          const selected = t.id === selectedId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect?.(t)}
              className={`w-full rounded-xl p-3.5 text-left transition ${
                selected ? "bg-blue-50" : "bg-slate-50 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[13px] font-semibold text-slate-900">{t.name}</span>
                <span className="shrink-0 text-[10px] text-slate-400">{t.type}</span>
              </div>
              <p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-slate-500">{t.preview}</p>
              <span
                className={`mt-2 inline-block rounded border bg-white px-1.5 py-0.5 text-[10px] font-medium capitalize ${
                  statusStyle[t.status] ?? statusStyle.pending
                }`}
              >
                {t.status}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}