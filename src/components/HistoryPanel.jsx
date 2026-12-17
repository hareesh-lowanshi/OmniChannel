import { ArrowLeft } from "lucide-react";
import Tag from "./Tag";

/**
 *  items    : history chats of the visitor ({ id, initials, name, preview, tags })
 *  activeId : the history chat that is open in the chat window (highlighted)
 *  onSelect(item) : a history card is clicked (its chat opens in the chat window)
 *  onBack   : optional. Shows a back arrow below xl (mobile) that returns to the chat.
 */
export default function HistoryPanel({ items, activeId, onSelect, onBack }) {
  return (
    <section className="flex h-full min-h-0 w-full flex-col bg-white p-3 xl:rounded-xl xl:p-4">
      <div className="flex items-center gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to chat"
            className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-900 active:bg-slate-100 xl:hidden"
          >
            <ArrowLeft size={22} />
          </button>
        )}
        <h3 className="text-sm font-semibold text-slate-900">History ({items.length})</h3>
      </div>

      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((h) => {
          const active = h.id === activeId;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => onSelect?.(h)}
              className={`flex w-full cursor-pointer gap-3 rounded-lg border bg-white p-3 text-left shadow-[0_1px_6px_rgba(15,23,42,0.08)] transition hover:bg-slate-50 ${
                active ? "border-slate-100 border-l-[3px] border-l-[#0A6BFB]" : "border-slate-100"
              }`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                  active ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
                }`}
              >
                {h.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-slate-900">{h.name}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">{h.preview}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {h.tags.map((t) => (
                    <Tag key={t.label} {...t} />
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}