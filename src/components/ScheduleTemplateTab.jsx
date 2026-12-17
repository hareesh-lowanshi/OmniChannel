import { ChevronDown, Sparkles } from "lucide-react";

const templates = [
  { id: "fon_uti(in)", preview: "Hello, following up on our last conversation." },
  { id: "welcome_message", preview: "Hi! Welcome to Foneswitch, how can we help you today?" },
  { id: "order_update", preview: "Your order status has been updated." },
];

const labelClass = "mb-1.5 block text-xs font-medium text-slate-500";
const fieldClass =
  "h-10 w-full min-w-0 appearance-none rounded-lg border border-[#D4D7E3] bg-white pl-9 pr-9 text-[13px] " +
  "text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 xl:h-11";

/**
 * "Template" tab content of the Schedule modal.
 *
 *  value  : { datetime, templateId, notes }
 *  onChange(next) : sends the whole object whenever a field changes
 */
export default function ScheduleTemplateTab({ value, onChange }) {
  const set = (patch) => onChange?.({ ...value, ...patch });
  const selected = templates.find((t) => t.id === value.templateId) ?? templates[0];

  return (
    <div className="rounded-xl bg-blue-50/60 p-3 xl:p-4">
      <h3 className="text-sm font-semibold text-slate-900 xl:text-[15px]">Send Template</h3>
      <p className="mt-1 text-[11px] text-slate-500 xl:text-xs">
        Configure the delivery details, preview the template, and add any custom notes.
      </p>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="template-datetime" className={labelClass}>
          Select Date Time
        </label>
        <div className="relative">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#0A6BFB]">📅</span>
          <input
            id="template-datetime"
            type="datetime-local"
            value={value.datetime}
            onChange={(e) => set({ datetime: e.target.value })}
            className={fieldClass}
          />
        </div>
      </div>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="template-select" className={labelClass}>
          Select And Preview Template
        </label>
        <div className="relative">
          <select
            id="template-select"
            value={selected.id}
            onChange={(e) => set({ templateId: e.target.value })}
            className={`${fieldClass} h-auto py-2.5 pl-9 xl:h-auto`}
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute left-2.5 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-purple-100 text-purple-600">
            <Sparkles size={11} />
          </span>
          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-3.5 text-slate-500" />
        </div>
        <p className="mt-1.5 rounded-lg bg-white px-3 py-2 text-[11px] text-slate-500">
          <span className="font-medium text-slate-700">Preview: </span>
          {selected.preview}
        </p>
      </div>

      <div className="mt-3 xl:mt-4">
        <label htmlFor="template-notes" className={labelClass}>
          Notes
        </label>
        <textarea
          id="template-notes"
          value={value.notes}
          onChange={(e) => set({ notes: e.target.value })}
          placeholder="Add any context, personalization, or delivery instructions here."
          className="min-h-[64px] w-full resize-none rounded-lg border border-[#D4D7E3] bg-white p-3 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 xl:min-h-[70px]"
        />
      </div>
    </div>
  );
}