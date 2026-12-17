import { Calendar, ChevronsUpDown } from "lucide-react";

const ALL_QUEUES = [{ value: "", label: "All Queues" }];

// label: 400 / 14px / lh 22px / #141414
const labelClass = "mb-1.5 block text-[13px] font-medium leading-5 text-[#141414]";

// input / select text: 500 / 15px / lh 150% / letter-spacing -2% / #121212
const fieldBase =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 text-[14px] font-normal leading-[1.5] tracking-normal text-[#121212] " +
  "focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

// Turns the native calendar icon into a transparent overlay over the whole input (a click opens the picker)
const dateOverlay =
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

/**
 * Filter card at the top: To / From date, Queues dropdown, Reset + Apply.
 *
 *  value    : { to, from, queue }   (dates "YYYY-MM-DD"; queue is a queue id, "" for all queues)
 *  onChange(next)
 *  onApply() / onReset()
 *  queues   : [{ value, label }]    (default: only "All Queues")
 *  applying : true => Apply button disabled
 */
export default function QueueFilters({
  value,
  onChange,
  onApply,
  onReset,
  queues = ALL_QUEUES,
  applying = false,
}) {
  const set = (patch) => onChange?.({ ...value, ...patch });

  const dateField = (id, label, key) => (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <Calendar size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
        <input
          id={id}
          type="date"
          value={value[key]}
          onChange={(e) => set({ [key]: e.target.value })}
          className={`${fieldBase} pl-9 pr-3 ${dateOverlay}`}
        />
      </div>
    </div>
  );

  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-4">
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
        {dateField("queue-from", "From", "from")}
        {dateField("queue-to", "To", "to")}

        <div>
          <label htmlFor="queue-select" className={labelClass}>Queues</label>
          <div className="relative">
            <select
              id="queue-select"
              value={value.queue}
              onChange={(e) => set({ queue: e.target.value })}
              className={`${fieldBase} appearance-none pl-3 pr-9`}
            >
              {queues.map((q) => (
                <option key={q.value} value={q.value}>{q.label}</option>
              ))}
            </select>
            <ChevronsUpDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
          </div>
        </div>

        {/* buttons: 500 / 14px / lh 150% */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onReset}
            className="h-10 min-w-[66px] rounded-lg border border-slate-200 bg-white px-4 text-[14px] font-medium leading-[1.5] text-[#0A6BFB] shadow-[0_1px_3px_rgba(15,23,42,0.1)] hover:bg-slate-50"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onApply}
            disabled={applying}
            className="h-10 min-w-[66px] rounded-lg bg-[#0A6BFB] px-4 text-[14px] font-medium leading-[1.5] text-white hover:bg-blue-700 disabled:opacity-60"
          >
            Apply
          </button>
        </div>
      </div>
    </section>
  );
}