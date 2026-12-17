import { Pencil, Trash2 } from "lucide-react";

const statusStyle = {
  active: "bg-green-100 text-green-600",
  inactive: "bg-slate-100 text-slate-500",
};

const gridCols =
  "grid grid-cols-[minmax(150px,1.6fr)_80px_80px_100px_minmax(170px,1.3fr)_90px] items-center gap-3 px-4";

// Figma text styles (smaller on mobile, Figma sizes from md and up)
const headText =
  "text-[11px] font-medium leading-[140%] tracking-normal text-[#6B7280] md:text-[12px]";
const cellText =
  "text-[12px] font-normal leading-[140%] tracking-normal text-[#0A0A0A] md:text-[13px]";
const codeText =
  "text-[11px] font-normal leading-[140%] tracking-normal text-[#4A5565]";

const pad = (n) => String(n).padStart(2, "0");
// "2026-07-07T01:23:33" => { date: "7/7/2026", time: "01:23:33" }
function splitDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "—", time: "" };
  return {
    date: `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
  };
}

/**
 * Dispositions table card. Clicking a row selects it.
 * On small screens the table scrolls horizontally inside the card.
 *
 *  dispositions : [{ id, name, code, color, status, callback, createdAt }]
 *  selectedId / onSelect(id)
 *  onEdit(d) / onDelete(d)
 *  loading
 *  nameLabel : heading of the first column (Figma says "Queue")
 */
export default function DispositionTable({
  dispositions,
  selectedId,
  onSelect,
  onEdit,
  onDelete,
  loading = false,
  nameLabel = "Queue",
}) {
  return (
    <section className="min-w-0 flex-1 rounded-xl border border-slate-200/70 bg-white p-3">
      <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="min-w-[760px]">
          {/* head */}
          <div className={`${gridCols} h-10 ${headText}`}>
            <span className="text-left">{nameLabel}</span>
            <span className="text-center">Status</span>
            <span className="text-center">Callback</span>
            <span className="text-center">Color</span>
            <span className="text-center">Created</span>
            <span className="text-center">Actions</span>
          </div>

          {loading && <p className="px-4 py-8 text-center text-[13px] text-slate-400">Loading...</p>}
          {!loading && dispositions.length === 0 && (
            <p className="px-4 py-8 text-center text-[13px] text-slate-400">No dispositions found</p>
          )}

          {dispositions.map((d) => {
            const created = splitDateTime(d.createdAt);
            const selected = d.id === selectedId;
            return (
              <div
                key={d.id}
                onClick={() => onSelect?.(d.id)}
                className={`${gridCols} h-[52px] cursor-pointer transition ${cellText} ${
                  selected ? "bg-blue-50/70" : "hover:bg-slate-50"
                }`}
              >
                {/* colour dot + name + code */}
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{d.name}</span>
                    <span className={`block truncate uppercase ${codeText}`}>{d.code}</span>
                  </span>
                </span>

                <span className="text-center">
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium capitalize ${
                      statusStyle[d.status] ?? statusStyle.inactive
                    }`}
                  >
                    {d.status}
                  </span>
                </span>

                <span className="text-center">{d.callback ? "Yes" : "No"}</span>
                <span className="text-center uppercase">{d.color}</span>

                <span className="flex items-center justify-center gap-4">
                  <span>{created.date}</span>
                  <span>{created.time}</span>
                </span>

                <span className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete?.(d);
                    }}
                    aria-label="Delete"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100"
                  >
                    <Trash2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit?.(d);
                    }}
                    aria-label="Edit"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-white text-[#0A6BFB] hover:bg-blue-50"
                  >
                    <Pencil size={13} />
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