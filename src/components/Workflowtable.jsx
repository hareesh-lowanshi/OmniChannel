import { useState } from "react";
import { Copy, Pencil, Play } from "lucide-react";

const levelStyle = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-600",
};

const gridCols =
  "grid grid-cols-[32px_minmax(170px,1.4fr)_minmax(130px,1fr)_minmax(110px,0.8fr)_minmax(210px,1.6fr)_minmax(200px,2fr)_120px] items-center gap-3 px-4";
const checkbox = "h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#0A6BFB]";
const iconBtn =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50";

/**
 * Workflows ka table + neeche "Showing X of Y" aur pagination.
 * Apna card nahi banata; page ka white card iske bahar hota hai.
 *
 *  workflows  : current page ke rows [{ id, name, category, level, tags[], description }]
 *  total      : filter ke baad kul workflows
 *  page / pageSize / onPageChange(page)
 *  loading
 *  onTest(w) / onDuplicate(w) / onEdit(w)
 */
export default function WorkflowTable({
  workflows,
  total,
  page,
  pageSize,
  onPageChange,
  loading = false,
  onTest,
  onDuplicate,
  onEdit,
}) {
  const [checked, setChecked] = useState(() => new Set());

  const allChecked = workflows.length > 0 && workflows.every((w) => checked.has(w.id));
  const toggleAll = () => setChecked(allChecked ? new Set() : new Set(workflows.map((w) => w.id)));
  const toggleOne = (id) =>
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="min-w-[1000px]">
          {/* head */}
          <div
            className={`${gridCols} h-10 border-y border-slate-100 bg-slate-50/60 text-[11px] font-medium uppercase tracking-wide text-slate-500`}
          >
            <input type="checkbox" className={checkbox} checked={allChecked} onChange={toggleAll} />
            <span>Workflow Name</span>
            <span>Category</span>
            <span>Level</span>
            <span>Tags</span>
            <span>Description</span>
            <span className="text-center">Actions</span>
          </div>

          {/* body */}
          {loading && <p className="px-4 py-8 text-center text-xs text-slate-400">Loading...</p>}
          {!loading && workflows.length === 0 && (
            <p className="px-4 py-8 text-center text-xs text-slate-400">No workflows found</p>
          )}

          {workflows.map((w) => (
            <div
              key={w.id}
              className={`${gridCols} h-[52px] border-b border-slate-100 text-xs text-slate-800 hover:bg-slate-50/60`}
            >
              <input
                type="checkbox"
                className={checkbox}
                checked={checked.has(w.id)}
                onChange={() => toggleOne(w.id)}
              />
              <span className="truncate text-[13px] font-medium text-slate-900">{w.name}</span>

              <span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                  {w.category}
                </span>
              </span>

              <span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${
                    levelStyle[w.level] ?? levelStyle.beginner
                  }`}
                >
                  {w.level}
                </span>
              </span>

              <span className="flex min-w-0 flex-wrap gap-1 overflow-hidden">
                {w.tags.map((t) => (
                  <span key={t} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">
                    {t}
                  </span>
                ))}
              </span>

              <span className="truncate text-slate-500">{w.description}</span>

              <span className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => onTest?.(w)}
                  className="flex h-7 items-center gap-1.5 rounded-md bg-[#0B0B0F] px-2.5 text-[11px] font-medium text-white hover:bg-slate-800"
                >
                  <Play size={10} /> Test
                </button>
                <button type="button" onClick={() => onDuplicate?.(w)} aria-label="Duplicate" className={iconBtn}>
                  <Copy size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit?.(w)}
                  aria-label="Edit"
                  className={`${iconBtn} text-[#0A6BFB]`}
                >
                  <Pencil size={12} />
                </button>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* footer */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="text-[11px] text-slate-500">
          Showing {workflows.length} of {total} workflows
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange?.(page - 1)}
            className="h-7 rounded-md border border-slate-200 bg-white px-3 text-[11px] text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onPageChange?.(n)}
              className={`h-7 min-w-[28px] rounded-md px-2 text-[11px] font-medium ${
                n === page
                  ? "bg-[#0B0B0F] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {n}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(page + 1)}
            className="h-7 rounded-md border border-slate-200 bg-white px-3 text-[11px] text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}