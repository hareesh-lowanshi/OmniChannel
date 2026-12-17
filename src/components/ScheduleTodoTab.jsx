import { ChevronDown, User } from "lucide-react";

const labelClass = "mb-1.5 block text-xs font-medium text-slate-500";
const fieldClass =
  "h-10 w-full min-w-0 appearance-none rounded-lg border border-[#D4D7E3] bg-white pl-9 pr-9 text-[13px] " +
  "text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 xl:h-11";

/**
 * "To-do" tab content of the Schedule modal.
 *
 *  value  : { datetime, assignee, description }
 *  onChange(next) : sends the whole object whenever a field changes
 */
export default function ScheduleTodoTab({ value, onChange, assignees = ["Agent 1", "Agent 2", "Me"] }) {
  const set = (patch) => onChange?.({ ...value, ...patch });

  return (
    <div className="rounded-xl bg-blue-50/60 p-3 xl:p-4">
      <h3 className="text-sm font-semibold text-slate-900 xl:text-[15px]">To-do</h3>
      <p className="mt-1 text-[11px] text-slate-500 xl:text-xs">
        Set a due date and time, assign an owner, and add a short description for the task.
      </p>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="todo-datetime" className={labelClass}>
          Todo Date Time
        </label>
        <div className="relative">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#0A6BFB]">📅</span>
          <input
            id="todo-datetime"
            type="datetime-local"
            value={value.datetime}
            onChange={(e) => set({ datetime: e.target.value })}
            className={fieldClass}
          />
        </div>
      </div>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="todo-assignee" className={labelClass}>
          Assign to
        </label>
        <div className="relative">
          <User size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]" />
          <select
            id="todo-assignee"
            value={value.assignee}
            onChange={(e) => set({ assignee: e.target.value })}
            className={fieldClass}
          >
            <option value="" disabled>
              Select assignee
            </option>
            {assignees.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
        </div>
      </div>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="todo-desc" className={labelClass}>
          Description
        </label>
        <textarea
          id="todo-desc"
          value={value.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="Add a short task description or note here."
          className="min-h-[72px] w-full resize-none rounded-lg border border-[#D4D7E3] bg-white p-3 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 xl:min-h-[90px]"
        />
      </div>
    </div>
  );
}