import { useEffect, useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

const labelClass = "mb-1.5 block text-xs font-normal leading-[22px] text-[#4A5565]";
const boxClass =
  "w-full rounded-lg border border-[#D4D7E3] bg-white px-3.5 text-[14px] font-medium leading-5 text-[#2A2A2A] " +
  "placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";
const inputClass = `h-11 ${boxClass}`;
const textareaClass = `min-h-[88px] resize-y py-3 ${boxClass}`;
const hintClass = "mt-1.5 text-xs font-normal leading-[18px] text-[#868C98]";

const SPAN_CLASS = { 1: "", 2: "sm:col-span-2", 3: "sm:col-span-3" };

// One form field: picks the right input by field.type
function Field({ field, value, onChange, isSet }) {
  const [show, setShow] = useState(false);
  const id = field.id ?? field.name;
  const val = value ?? "";
  const change = (e) => onChange(field.name, e.target.value);
  const common = { id, value: val, onChange: change, placeholder: field.placeholder };

  if (field.type === "checkbox") {
    return (
      <label className="flex h-full min-h-11 items-center gap-2 pt-6 text-[13px] text-[#4A5565]">
        <input
          type="checkbox"
          checked={val === "1" || val === "true"}
          onChange={(e) => onChange(field.name, e.target.checked ? "1" : "0")}
          className="h-4 w-4 accent-[#0A6BFB]"
        />
        {field.label}
      </label>
    );
  }

  let control;
  if (field.type === "password") {
    control = (
      <div className="relative">
        <input
          {...common}
          type={show ? "text" : "password"}
          placeholder={isSet ? "Saved. Type to replace" : field.placeholder}
          autoComplete="new-password"
          className={`${inputClass} pr-10`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide" : "Show"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0A6BFB]"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    );
  } else if (field.type === "textarea") {
    control = <textarea {...common} className={textareaClass} />;
  } else if (field.type === "select") {
    // keep a saved value that is not in the option list
    const known = field.options.some((o) => o.value === val);
    control = (
      <select id={id} value={val} onChange={change} className={inputClass}>
        {!known && <option value={val}>{val || "Select"}</option>}
        {field.options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  } else if (field.type === "color") {
    control = (
      <div className="flex gap-2">
        <input {...common} className={`${inputClass} min-w-0`} />
        <input
          type="color"
          aria-label={`${field.label} picker`}
          value={/^#[0-9a-f]{6}$/i.test(val) ? val : "#ffffff"}
          onChange={change}
          className="h-11 w-11 shrink-0 cursor-pointer rounded-lg border border-[#D4D7E3] bg-white p-1.5"
        />
      </div>
    );
  } else {
    control = (
      <input {...common} readOnly={field.readOnly} className={`${inputClass} ${field.readOnly ? "!bg-slate-50" : ""}`} />
    );
  }

  return (
    <div>
      <label htmlFor={id} className={labelClass}>{field.label}</label>
      {control}
      {field.hint && <p className={hintClass}>{field.hint}</p>}
    </div>
  );
}

function PluginCode({ plugin }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plugin.code);
      toast.success("Code copied");
    } catch {
      toast.error("Could not copy. Please select and copy the code.");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label htmlFor="widget_key" className={labelClass}>Tenant Widget Key</label>
        <input id="widget_key" readOnly value={plugin.key} className={inputClass} />
      </div>
      <textarea aria-label="Plugin code" readOnly value={plugin.code} className={`${textareaClass} font-mono !text-xs`} />
      <button
        type="button"
        onClick={copy}
        disabled={!plugin.code}
        className="h-10 self-end rounded-lg bg-[#0A6BFB] px-5 text-[14px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        Copy Code
      </button>
    </div>
  );
}

/** Right panel: channel name + status + fields (schema-driven). */
export default function ChannelConfigForm({ channel, values, onSave, onReset, onToggleActive }) {
  const [form, setForm] = useState(values ?? {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(values ?? {});
  }, [values]);

  const set = (name, v) => setForm((f) => ({ ...f, [name]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave?.(form);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setForm(values ?? {});
    onReset?.();
  };

  if (!channel) return null;

  const grid = (fields) => (
    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
      {fields
        .filter((f) => !f.showWhen || form[f.showWhen.name] === f.showWhen.value)
        .map((f) => (
          // channel name in the key resets "show password" when the channel changes
          <div key={`${channel.name}-${f.name}`} className={SPAN_CLASS[f.span] ?? ""}>
            <Field field={f} value={form[f.name]} onChange={set} isSet={channel.secretSet?.[f.name]} />
          </div>
        ))}
    </div>
  );

  return (
    <section className="min-w-0 flex-1 rounded-xl bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-medium leading-[150%] text-[#101010]">{channel.name}</h2>
          <p className="text-[13px] font-normal leading-5 text-[#4E657F]">{channel.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => onToggleActive?.(!channel.active)}
          aria-pressed={channel.active}
          className={`flex h-8 shrink-0 items-center gap-2 rounded-full px-3.5 text-[14px] font-semibold leading-5 transition ${
            channel.active ? "bg-[#EAF5EE] text-[#157F3B]" : "bg-slate-100 text-slate-500"
          }`}
        >
          {channel.active ? "Active" : "Inactive"}
          <span
            className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border-[1.5px] ${
              channel.active ? "border-[#157F3B]" : "border-slate-400"
            }`}
          >
            {channel.active && <Check size={12} strokeWidth={2.5} />}
          </span>
        </button>
      </div>

      {channel.fields?.length > 0 && <div className="mt-5">{grid(channel.fields)}</div>}

      {channel.sections?.map((section) => (
        <div key={section.title} className="mt-6 rounded-xl border border-slate-100 p-4">
          <h3 className="mb-4 text-[14px] font-semibold leading-5 text-[#101010]">{section.title}</h3>
          {section.description && <p className={`${hintClass} -mt-3 mb-4`}>{section.description}</p>}
          {section.fields?.length > 0 && grid(section.fields)}
          {section.groups?.map((group) => (
            <div key={group.title} className="mt-6">
              <h4 className="mb-4 text-[14px] font-semibold leading-5 text-[#101010]">{group.title}</h4>
              {grid(group.fields)}
            </div>
          ))}
          {section.plugin && <PluginCode plugin={section.plugin} />}
          {section.footnote && <p className={`${hintClass} mt-4`}>{section.footnote}</p>}
        </div>
      ))}

      {channel.notes && (
        <div className="mt-4">
          <Field field={{ ...channel.notes, type: "textarea" }} value={form[channel.notes.name]} onChange={set} />
        </div>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-[14px] font-medium leading-5 text-[#0A6BFB] hover:bg-slate-50"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="h-10 rounded-lg bg-[#0A6BFB] px-5 text-[14px] font-medium leading-5 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </section>
  );
}