import { Pencil, Trash2 } from "lucide-react";

const statusStyle = {
  active: "bg-green-100 text-[#016630]",
  inactive: "bg-slate-100 text-slate-500",
};

// Figma: 31.5 x 28 (hug), radius 6.75px, 1px border, 8.75px horizontal padding, white background
const iconButton =
  "flex h-7 shrink-0 items-center justify-center gap-[5.25px] rounded-[6.75px] border bg-white px-[8.75px]";

/**
 * A single pause code card.
 * Figma: vertical flow, 14px padding, 6px gap, 12.75px radius, 1px border (#000 at 10%), min height 175.25px.
 * Width follows the grid column. Text sizes: smaller on mobile, Figma sizes from md and up.
 *
 *  pauseCode : { id, name, code, description, color, status: "active" | "inactive", createdOn }
 *  onEdit(pauseCode) / onDelete(pauseCode)
 */
export default function PauseCodeCard({ pauseCode, onEdit, onDelete }) {
  const { name, code, description, color, status, createdOn } = pauseCode;

  return (
    <div className="flex min-h-[175.25px] flex-col gap-2 rounded-[12.75px] border border-black/10 bg-white p-[14px]">
      {/* name + status badge */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="truncate text-[14px] font-medium leading-6 tracking-normal text-[#101010] md:text-[16px]">
          {name}
        </h3>
        <span
          className={`flex h-[22px] min-w-[64px] shrink-0 items-center justify-center rounded-[6.75px] px-2 text-[11px] font-medium capitalize leading-[14px] ${
            statusStyle[status] ?? statusStyle.inactive
          }`}
        >
          {status}
        </span>
      </div>

      {/* code chip */}
      <span className="flex h-5 w-fit items-center rounded-md border border-slate-300 px-2 text-[11px] font-medium text-slate-900">
        {code}
      </span>

      {/* description */}
      <p className="break-words text-[13px] font-normal leading-5 text-[#4A5565] md:text-[14px]">
        {description}
      </p>

      {/* color + created on  |  delete + edit (pinned to the bottom of the card) */}
      <div className="mt-auto flex items-end justify-between gap-2">
        <div className="space-y-0.5 text-[12px] font-normal leading-[18px] text-[#6A7282]">
          <p>Color {color}</p>
          <p>Created on - {createdOn}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDelete?.(pauseCode)}
            aria-label="Delete"
            className={`${iconButton} border-rose-200 text-rose-500 hover:bg-rose-50`}
          >
            <Trash2 size={14} />
          </button>
          <button
            type="button"
            onClick={() => onEdit?.(pauseCode)}
            aria-label="Edit"
            className={`${iconButton} border-blue-200 text-[#0A6BFB] hover:bg-blue-50`}
          >
            <Pencil size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}