import { Copy, Pencil, Play } from "lucide-react";

const levelStyle = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-600",
};

const iconBtn =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50";

/**
 * Ek workflow ka card.
 *
 *  workflow : { id, name, level, category, description, tags[] }
 *  onTest(workflow) / onDuplicate(workflow) / onEdit(workflow)
 */
export default function WorkflowCard({ workflow, onTest, onDuplicate, onEdit }) {
  const { name, level, category, description, tags = [] } = workflow;

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-4 shadow-[0_1px_6px_rgba(15,23,42,0.06)]">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[15px] font-semibold leading-snug text-slate-900">{name}</h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${levelStyle[level] ?? levelStyle.beginner}`}>
          {level}
        </span>
      </div>

      <span className="mt-2 w-fit rounded-md border border-slate-200 px-2 py-0.5 text-[11px] text-slate-700">
        {category}
      </span>

      <p className="mt-3 text-xs leading-relaxed text-slate-500">{description}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {tags.map((t) => (
          <span key={t} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">
            {t}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center gap-2 pt-4">
        <button
          type="button"
          onClick={() => onTest?.(workflow)}
          className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0B0B0F] text-[13px] font-medium text-white hover:bg-slate-800"
        >
          <Play size={13} /> Test
        </button>
        <button type="button" onClick={() => onDuplicate?.(workflow)} aria-label="Duplicate" className={iconBtn}>
          <Copy size={14} />
        </button>
        <button type="button" onClick={() => onEdit?.(workflow)} aria-label="Edit" className={iconBtn}>
          <Pencil size={14} />
        </button>
      </div>
    </div>
  );
}