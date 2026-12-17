import { Pencil, Trash2, User, Zap } from "lucide-react";
import dropActionIcon from "../assets/drop-action.svg"; // adjust the path to your folder structure

// Circular "Drop Time" indicator: thick blue ring (small gap at the top) with e.g. "60s" in the middle
function DropTimeRing({ seconds }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const pct = Math.min(0.86, seconds / 70); // like Figma: the ring never closes completely
  return (
    <svg viewBox="0 0 56 56" className="h-14 w-14 shrink-0 -rotate-90">
      <circle cx="28" cy="28" r={r} fill="none" stroke="#E2E8F0" strokeWidth="4" />
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        stroke="#0A6BFB"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${pct * c} ${c}`}
      />
      {/* Figma: 600, 11.5px, #0A0A0A (font comes from the page) */}
      <text
        x="28"
        y="32"
        textAnchor="middle"
        className="fill-[#0A0A0A] text-[12px] font-semibold"
        style={{ transform: "rotate(90deg)", transformOrigin: "28px 28px" }}
      >
        {seconds}s
      </text>
    </svg>
  );
}

// All stat icons share one size, so every stat label lines up on the same baseline
const ICON_CIRCLE =
  "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0A6BFB]";

// Icon circle with a "Label  value" line below it (Agents / Active / Level / Drop Action).
// noBg=true: the icon (an image) brings its own background, so the blue circle is not added.
// Figma: label 400 16px #4A5565, value 600 16px #0A0A0A (13px on mobile).
function StatColumn({ icon, label, value, noBg = false, className = "" }) {
  return (
    <div className={`flex min-w-0 flex-col items-start gap-1 ${className}`}>
      {noBg ? icon : <span className={ICON_CIRCLE}>{icon}</span>}
      <span className="break-words text-[13px] font-normal leading-[150%] tracking-normal text-[#4A5565] sm:whitespace-nowrap md:text-[14px]">
        {label} <span className="font-semibold text-[#0A0A0A]">{value}</span>
      </span>
    </div>
  );
}

// From sm up the stats sit in one row: a thin divider before every stat except the first
const STAT_CELL =
  "sm:border-l sm:border-slate-100 sm:px-5 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0 xl:px-6 2xl:px-[30px]";

// Thin vertical line between the groups of the single-row layout (xl and up)
function XlDivider() {
  return <span className="hidden h-12 w-px shrink-0 bg-slate-100 xl:block" />;
}

// Square icon button (Delete / Edit): 32px on touch screens, 28px from md (same height as the routing chip)
const iconBtn = "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-white md:h-7 md:w-7";

/**
 * One queue as a row card.
 *
 *  queue : {
 *    id, name, code, isActive, agents, active, level, dropAction,
 *    totalChats, chatCapacity (null when unknown), waiting, routing ("ROUND_ROBIN"...),
 *    dropTimeSeconds
 *  }
 *  onEdit(queue) / onDelete(queue)
 *
 * Layout (Figma): row 1 = name + badge on the left, routing chip + Delete + Edit on the right;
 * row 2 = stats, Total Chats progress and the Drop Time ring.
 *
 * Responsive row 2:
 *  mobile  : stats in a 2x2 grid, then progress, then Drop Time (stacked)
 *  sm - lg : stats in one row with dividers, then progress, then Drop Time (stacked)
 *  xl+     : everything in a single row like Figma. The blue bar fills the free width of the row;
 *            the orange "waiting" bar is a fixed 32px and Drop Time sits at the right edge.
 *
 * The "N Waiting" legend is always shown (even for 0); the orange bar only appears
 * when at least one chat is waiting.
 */
export default function QueueCard({ queue, onEdit, onDelete }) {
  const {
    name, code, isActive, agents, active, level, dropAction,
    totalChats, chatCapacity, waiting, routing, dropTimeSeconds,
  } = queue;

  const chatsOnly = Math.max(0, totalChats - waiting);
  const hasWaiting = waiting > 0;

  return (
    <div className={`min-w-0 rounded-xl border-l-4 bg-white p-3 shadow-[0_1px_6px_rgba(15,23,42,0.06)] md:p-4 ${isActive ? "border-[#0A6BFB]" : "border-slate-300 opacity-70"}`}>
      {/* row 1: name + badge (left), routing chip + actions (right).
          On mobile the right group drops to its own line: chip on the left, buttons on the right. */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <h3 className="truncate text-[15px] font-medium leading-[150%] tracking-normal text-[#101010] md:text-[16px]">
            {name}
          </h3>
          {code && (
            <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-0.5 text-[12px] font-medium leading-5 tracking-normal text-[#101010]">
              {code}
            </span>
          )}
          {!isActive && (
            <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              Inactive
            </span>
          )}
        </div>

        <div className="flex w-full items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-end">
          <span className="truncate rounded-md bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium uppercase leading-[140%] tracking-[0.01em] text-[#525866] md:text-[12px]">
            {routing}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onDelete?.(queue)}
              aria-label="Delete"
              className={`${iconBtn} border-rose-200 text-rose-500 hover:bg-rose-50`}
            >
              <Trash2 size={14} />
            </button>
            <button
              type="button"
              onClick={() => onEdit?.(queue)}
              aria-label="Edit"
              className={`${iconBtn} border-blue-200 text-[#0A6BFB] hover:bg-blue-50`}
            >
              <Pencil size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* row 2: stacked below xl, one row from xl */}
      <div className="mt-3 flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center xl:gap-6 2xl:gap-[30px]">
        {/* stats: 2x2 grid on mobile, one row with dividers from sm */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:flex-wrap sm:items-center sm:gap-0 sm:gap-y-3 xl:shrink-0 xl:flex-nowrap">
          <StatColumn icon={<User size={13} />} label="Agents" value={agents} className={STAT_CELL} />
          <StatColumn
            icon={<span className={`h-2 w-2 rounded-full ${isActive && active > 0 ? "bg-green-500" : "bg-slate-300"}`} />}
            label="Active"
            value={active}
            className={STAT_CELL}
          />
          <StatColumn icon={<Zap size={13} />} label="Level" value={level} className={STAT_CELL} />
          <StatColumn
            icon={<img src={dropActionIcon} alt="" className="h-[30px] w-[30px] shrink-0" />}
            label="Drop Action"
            value={dropAction}
            noBg
            className={STAT_CELL}
          />
        </div>

        <XlDivider />

        {/* progress: a blue pill and (only when something waits) a fixed 32px orange pill, 6px apart.
            xl+: takes all the free width of the row. */}
        <div className="w-full min-w-0 xl:w-auto xl:min-w-[200px] xl:flex-1">
          {/* Figma: 400 12px #4A5565 */}
          <div className="flex items-center justify-between text-[12px] font-normal leading-[150%] tracking-normal text-[#4A5565] md:text-[13px]">
            <span>Total Chats</span>
            <span className="font-semibold text-[#0A0A0A]">
              {totalChats}
              {chatCapacity != null && `/${chatCapacity}`}
            </span>
          </div>
          <div className="mt-2 flex h-1.5 w-full items-center gap-1.5">
            <div className="h-full min-w-0 flex-1 rounded-full bg-[#0A6BFB]" />
            {hasWaiting && <div className="h-full w-8 shrink-0 rounded-full bg-amber-400" />}
          </div>
          {/* legend: "Chats" under the left end, "Waiting" under the right end (like Figma) */}
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 md:text-[12px]">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0A6BFB]" /> {chatsOnly} Chats
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> {waiting} Waiting
            </span>
          </div>
        </div>

        {/* Drop Time: label left and ring right when stacked; from xl a divider on the left and
            the group sits at the right edge. Figma: label 400 12px #4A5565 */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 xl:shrink-0 xl:justify-start xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0 2xl:pl-[30px]">
          <span className="text-[12px] font-normal leading-[150%] tracking-normal text-[#4A5565] md:text-[13px]">
            Drop Time
          </span>
          <DropTimeRing seconds={dropTimeSeconds} />
        </div>
      </div>
    </div>
  );
}