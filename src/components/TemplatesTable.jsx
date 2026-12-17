import { Check, Trash2 } from "lucide-react";

const statusStyle = {
  approved: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-600",
  rejected: "bg-red-100 text-red-600",
};
const qualityStyle = {
  pending: "bg-amber-100 text-amber-600",
  green: "bg-green-100 text-green-700",
  yellow: "bg-yellow-100 text-yellow-700",
  red: "bg-red-100 text-red-600",
  unknown: "bg-slate-100 text-slate-500",
};

const gridCols =
  "grid grid-cols-[50px_minmax(170px,1.6fr)_80px_100px_100px_minmax(140px,1.2fr)_90px] items-center gap-3 px-4";

/**
 * WhatsApp templates table. Selecting a row updates the preview on the right.
 * Mobile (below md): rows are shown as cards. md+: the table.
 *
 *  templates  : rows from mapWaTemplates()
 *  selectedId / onSelect(template)
 *  onCheck(t)  : check quality   |  onDelete(t)
 *  checkingId  : id of the template whose quality check is running
 *  loading
 */
export default function TemplatesTable({
  templates,
  selectedId,
  onSelect,
  onCheck,
  onDelete,
  checkingId = null,
  loading = false,
}) {
  return (
    <section className="min-w-0 flex-1 rounded-xl border border-slate-200/70 bg-white p-3">
      {/* ---------- Mobile: cards ---------- */}
      <div className="space-y-2.5 md:hidden">
        {loading && <p className="px-4 py-8 text-center text-xs text-slate-400">Loading...</p>}
        {!loading && templates.length === 0 && (
          <p className="px-4 py-8 text-center text-xs text-slate-400">No templates found</p>
        )}

        {!loading &&
          templates.map((t) => {
            const selected = t.id === selectedId;
            const checking = t.id === checkingId;
            return (
              <div
                key={t.id}
                onClick={() => onSelect?.(t)}
                className={`cursor-pointer rounded-xl border p-3 transition ${
                  selected ? "border-blue-200 bg-blue-50/70" : "border-slate-100 bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold text-slate-900">{t.name}</span>
                    <span className="block text-[10px] uppercase text-slate-400">
                      #{t.id} | {t.type} | {t.language}
                    </span>
                  </div>

                  {/* stopPropagation: clicking an action must not also select the card */}
                  <span className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={checking}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCheck?.(t);
                      }}
                      aria-label="Check quality"
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-[#0A6BFB] hover:bg-blue-100 disabled:opacity-60"
                    >
                      {checking ? (
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#0A6BFB] border-t-transparent" />
                      ) : (
                        <Check size={14} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete?.(t);
                      }}
                      aria-label="Delete"
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-[12px] leading-snug text-slate-500">{t.preview}</p>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${statusStyle[t.status] ?? statusStyle.pending}`}>
                    {t.status}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${qualityStyle[t.quality] ?? qualityStyle.unknown}`}>
                    {t.quality}
                  </span>
                </div>

                <p className="mt-2 text-[10px] leading-tight text-slate-400">
                  {t.updatedAt.date}, {t.updatedAt.time} | Meta: {t.metaUpdatedAt.date}, {t.metaUpdatedAt.time}
                </p>
              </div>
            );
          })}
      </div>

      {/* ---------- md+: table ---------- */}
      <div className="hidden overflow-x-auto md:block [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="min-w-[760px]">
          <div className={`${gridCols} h-9 rounded-lg bg-slate-50 text-[10px] font-medium uppercase tracking-wide text-slate-500`}>
            <span>ID</span>
            <span>Template</span>
            <span className="text-center">Language</span>
            <span className="text-center">Status</span>
            <span className="text-center">Quality</span>
            <span className="text-center">Updated</span>
            <span className="text-center">Action</span>
          </div>

          {loading && <p className="px-4 py-8 text-center text-xs text-slate-400">Loading...</p>}
          {!loading && templates.length === 0 && (
            <p className="px-4 py-8 text-center text-xs text-slate-400">No templates found</p>
          )}

          {!loading &&
            templates.map((t) => {
              const selected = t.id === selectedId;
              const checking = t.id === checkingId;
              return (
                <div
                  key={t.id}
                  onClick={() => onSelect?.(t)}
                  className={`${gridCols} min-h-[84px] cursor-pointer border-b border-slate-50 py-2.5 text-[11px] text-slate-800 transition ${
                    selected ? "bg-blue-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <span className="font-semibold text-slate-500">#{t.id}</span>

                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-slate-900">{t.name}</span>
                    <span className="block text-[9px] uppercase text-slate-400">{t.type}</span>
                    <span className="mt-1 block line-clamp-2 text-[10px] leading-snug text-slate-500">{t.preview}</span>
                  </span>

                  <span className="text-center">{t.language}</span>

                  <span className="text-center">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${statusStyle[t.status] ?? statusStyle.pending}`}>
                      {t.status}
                    </span>
                  </span>

                  <span className="text-center">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${qualityStyle[t.quality] ?? qualityStyle.unknown}`}>
                      {t.quality}
                    </span>
                  </span>

                  <span className="text-center leading-tight">
                    <span className="block">{t.updatedAt.date}, {t.updatedAt.time}</span>
                    <span className="mt-0.5 block text-[9px] text-slate-400">
                      Meta: {t.metaUpdatedAt.date}, {t.metaUpdatedAt.time}
                    </span>
                  </span>

                  {/* stopPropagation: clicking an action must not also select the row */}
                  <span className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      disabled={checking}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCheck?.(t);
                      }}
                      aria-label="Check quality"
                      title="Check quality"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-[#0A6BFB] hover:bg-blue-100 disabled:opacity-60"
                    >
                      {checking ? (
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#0A6BFB] border-t-transparent" />
                      ) : (
                        <Check size={13} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete?.(t);
                      }}
                      aria-label="Delete"
                      title="Delete"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100"
                    >
                      <Trash2 size={13} />
                    </button>
                  </span>
                </div>
              );
            })}
        </div>
      </div>
    </section>
  );
}