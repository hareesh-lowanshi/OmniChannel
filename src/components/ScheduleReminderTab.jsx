import { Bell, ChevronDown, Users } from "lucide-react";

const channels = ["Email", "SMS", "WhatsApp", "In-app"];

const labelClass = "mb-1.5 block text-xs font-medium text-slate-500";
const fieldClass =
  "h-10 w-full min-w-0 appearance-none rounded-lg border border-[#D4D7E3] bg-white pl-9 pr-9 text-[13px] " +
  "text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 xl:h-11";

/**
 * "Reminder" tab content of the Schedule modal.
 *
 *  value  : { recipients, channel, description }
 *  onChange(next) : sends the whole object whenever a field changes
 */
export default function ScheduleReminderTab({ value, onChange }) {
  const set = (patch) => onChange?.({ ...value, ...patch });

  return (
    <div className="rounded-xl bg-blue-50/60 p-3 xl:p-4">
      <h3 className="text-sm font-semibold text-slate-900 xl:text-[15px]">Reminder</h3>
      <p className="mt-1 text-[11px] text-slate-500 xl:text-xs">
        Choose who should be reminded, pick a delivery channel, and add a short description.
      </p>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="reminder-recipients" className={labelClass}>
          Select Users to Remind
        </label>
        <div className="relative">
          <Users size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
          <select
            id="reminder-recipients"
            value={value.recipients}
            onChange={(e) => set({ recipients: e.target.value })}
            className={fieldClass}
          >
            <option value="" disabled>
              Select recipients
            </option>
            <option value="agent">Agent</option>
            <option value="supervisor">Supervisor</option>
            <option value="me">Me</option>
          </select>
          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
        </div>
      </div>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="reminder-channel" className={labelClass}>
          Channel
        </label>
        <div className="relative">
          <Bell size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-orange-500" />
          <select
            id="reminder-channel"
            value={value.channel}
            onChange={(e) => set({ channel: e.target.value })}
            className={fieldClass}
          >
            {channels.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
        </div>
      </div>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="reminder-description" className={labelClass}>
          Description
        </label>
        <textarea
          id="reminder-description"
          value={value.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="Add a short reminder message or delivery note here."
          className="min-h-[72px] w-full resize-none rounded-lg border border-[#D4D7E3] bg-white p-3 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 xl:min-h-[90px]"
        />
      </div>
    </div>
  );
}