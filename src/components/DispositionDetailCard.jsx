import { Pencil, Trash2 } from "lucide-react";

const statusStyle = {
  active: "bg-green-100 text-green-600",
  inactive: "bg-slate-100 text-slate-500",
};

const pad = (n) => String(n).padStart(2, "0");
// ISO => "23/06/24"
function shortDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`;
}

/**
 * Detail card on the right side (details of the selected disposition).
 *
 *  disposition : { id, name, code, color, status, callback, createdAt, updatedAt }
 *  onEdit(d) / onDelete(d)
 */
export default function DispositionDetailCard({ disposition, onEdit, onDelete }) {
  const { name, code, color, status, callback, createdAt, updatedAt } = disposition;

  return (
    <aside className="w-full shrink-0 rounded-xl border border-slate-200/70 bg-white p-3.5 lg:w-[360px]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-[16px] font-medium leading-6" style={{ color }}>
            {name}
          </h3>
          <p className="mt-0.5 text-[12px] uppercase text-slate-500">{code}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600">
            Callback: {callback ? "Yes" : "No"}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
              statusStyle[status] ?? statusStyle.inactive
            }`}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div className="space-y-1 text-[13px] leading-5 text-slate-500">
          <p>Color {color}</p>
          <p>Created on - {shortDate(createdAt)}</p>
          <p>Updated on - {shortDate(updatedAt)}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDelete?.(disposition)}
            aria-label="Delete"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <Trash2 size={14} />
          </button>
          <button
            type="button"
            onClick={() => onEdit?.(disposition)}
            aria-label="Edit"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-white text-[#0A6BFB] hover:bg-blue-50"
          >
            <Pencil size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}