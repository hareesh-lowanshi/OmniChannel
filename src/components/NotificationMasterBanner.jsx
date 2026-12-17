import { Bell, ChevronDown, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { channelLabel } from "../utils/notificationMasters";

const CHANNEL_BADGE = {
  whatsapp: "bg-green-100 text-green-700",
  email: "bg-blue-100 text-[#0A6BFB]",
};

// Same square icon button as Delete / Edit on the queue card
const iconBtn = "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-white md:h-7 md:w-7";

function MasterRow({ master, onEdit, onDisable, onEnable }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-slate-200/70 bg-slate-50/70 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.02em] ${
            CHANNEL_BADGE[master.channel] ?? "bg-slate-100 text-slate-600"
          }`}
        >
          {channelLabel(master.channel)}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[14px] font-medium leading-5 text-[#101010]">
            <span className="truncate">{master.name}</span>
            {!master.isActive && (
              <span className="shrink-0 rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                Inactive
              </span>
            )}
          </p>
          <p className="truncate text-[12px] leading-5 text-[#4E657F]">{master.message || "No message"}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
        {master.isActive ? (
          <button
            type="button"
            onClick={() => onDisable?.(master)}
            aria-label="Disable"
            title="Disable"
            className={`${iconBtn} border-rose-200 text-rose-500 hover:bg-rose-50`}
          >
            <Trash2 size={14} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onEnable?.(master)}
            aria-label="Enable"
            title="Enable"
            className={`${iconBtn} border-green-200 text-green-600 hover:bg-green-50`}
          >
            <Power size={14} />
          </button>
        )}
        <button
          type="button"
          onClick={() => onEdit?.(master)}
          aria-label="Edit"
          title="Edit"
          className={`${iconBtn} border-blue-200 text-[#0A6BFB] hover:bg-blue-50`}
        >
          <Pencil size={14} />
        </button>
      </div>
    </div>
  );
}

/**
 * "Notification Master" banner. The "N Templates Configured" pill opens the list of masters below it.
 *
 *  masters   : [{ id, name, channel, message, isActive, ... }]
 *  loading   : bool
 *  error     : string (shown inside the open panel)
 *  open      : bool (list visible)
 *  onToggle(): pill click
 *  onAdd() / onEdit(master) / onDisable(master) / onEnable(master)
 *
 * Figma: title 500 18px #101010, description 400 13px #4E657F (15px / 12px on mobile).
 */
export default function NotificationMasterBanner({
  masters = [],
  loading = false,
  error = "",
  open = false,
  onToggle,
  onAdd,
  onEdit,
  onDisable,
  onEnable,
}) {
  const activeCount = masters.filter((m) => m.isActive).length;

  return (
    <div className="rounded-xl border border-slate-200/70 bg-white">
      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Bell size={17} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#0A6BFB] ring-2 ring-white" />
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-medium leading-[150%] tracking-normal text-[#101010] md:text-[18px]">
              Notification Master
            </p>
            <p className="text-[12px] font-normal leading-5 tracking-normal text-[#4E657F] md:text-[13px]">
              Email and WhatsApp notification templates used by queue drop actions.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex h-8 shrink-0 items-center gap-2 self-start rounded-lg bg-slate-100 px-3 text-[12px] font-medium text-slate-700 hover:bg-slate-200 sm:self-auto"
        >
          <span className="flex h-5 min-w-5 items-center justify-center rounded bg-white px-1 text-[11px] font-semibold text-slate-500">
            {activeCount}
          </span>
          Templates Configured
          <ChevronDown size={13} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <div className="space-y-2 border-t border-slate-100 px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-slate-500">
              {masters.length} {masters.length === 1 ? "template" : "templates"}
            </span>
            <button
              type="button"
              onClick={onAdd}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-[#0A6BFB] px-3 text-[12px] font-medium text-white hover:bg-blue-700"
            >
              <Plus size={14} /> Add Template
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600">
              {error}
            </p>
          )}
          {loading && <p className="py-4 text-center text-xs text-slate-400">Loading...</p>}
          {!loading && !error && masters.length === 0 && (
            <p className="py-4 text-center text-xs text-slate-400">
              No templates yet. Add one to use it in queue drop actions.
            </p>
          )}

          {masters.map((m) => (
            <MasterRow key={m.id} master={m} onEdit={onEdit} onDisable={onDisable} onEnable={onEnable} />
          ))}
        </div>
      )}
    </div>
  );
}