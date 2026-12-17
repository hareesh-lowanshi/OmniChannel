import { useEffect, useState } from "react";
import { ChevronDown, MousePointerClick, Plus, Trash2, X } from "lucide-react";

// Inspector title icon from the assets folder (rename the file here if you rename it)
import inspectorIcon from "../assets/Frame_52.svg";
import { INSPECTOR_FIELDS } from "../utils/flowInspector";

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-medium text-[#0A0A0A] " +
  "placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";
const textareaClass =
  "min-h-[64px] w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] font-medium text-[#0A0A0A] " +
  "placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";
const labelClass = "mb-1 block text-[11px] font-semibold text-[#4A5565]";
const hintClass = "mt-1 text-[11px] leading-4 text-slate-500";

/* Option list (Choice / WhatsApp options) and plain text list (email parameters) */
function ListField({ field, data, onChange }) {
  const items = Array.isArray(data[field.key]) ? data[field.key] : [];
  const isOption = field.type === "optionList";
  const textOf = (item) => (isOption ? item?.label ?? "" : item ?? "");

  const setItem = (index, value) =>
    onChange({
      [field.key]: items.map((item, i) => (i === index ? (isOption ? { ...item, label: value } : value) : item)),
    });

  const add = () =>
    onChange({
      [field.key]: [...items, isOption ? { label: `${field.itemLabel} ${items.length + 1}` } : ""],
    });

  // removedOption tells the canvas which output was removed, so its line is removed too
  const remove = (index) =>
    onChange({ [field.key]: items.filter((_, i) => i !== index) }, isOption ? { removedOption: index } : undefined);

  return (
    <div>
      <span className={labelClass}>{field.label}</span>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              value={textOf(item)}
              onChange={(e) => setItem(index, e.target.value)}
              aria-label={`${field.itemLabel} ${index + 1}`}
              placeholder={`${field.itemLabel} ${index + 1}`}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label={`Remove ${field.itemLabel} ${index + 1}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={add}
        className="mt-2 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 text-[12px] font-medium text-slate-600 hover:bg-slate-50"
      >
        <Plus size={13} />
        {field.addLabel}
      </button>
    </div>
  );
}

/* One field of the selected card */
function Field({ field, data, onChange }) {
  const { key, label, type, placeholder } = field;
  const value = data[key];
  const hint = typeof field.hint === "function" ? field.hint(data) : field.hint;
  const id = `inspector-${key}`;

  if (type === "optionList" || type === "stringList") {
    return <ListField field={field} data={data} onChange={onChange} />;
  }

  if (type === "checkbox") {
    return (
      <div>
        <label className="flex items-center gap-2 text-[12px] font-medium text-[#0A0A0A]">
          <input
            type="checkbox"
            checked={Boolean(value ?? field.defaultValue ?? false)}
            onChange={(e) => onChange({ [key]: e.target.checked })}
            className="h-3.5 w-3.5 accent-[#0A6BFB]"
          />
          {label}
        </label>
        {hint && <p className={hintClass}>{hint}</p>}
      </div>
    );
  }

  if (type === "select") {
    const options = field.options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
    return (
      <div>
        <label htmlFor={id} className={labelClass}>{label}</label>
        <div className="relative">
          <select
            id={id}
            value={value ?? field.defaultValue ?? options[0]?.value ?? ""}
            onChange={(e) => onChange({ [key]: e.target.value })}
            className={`${inputClass} appearance-none pr-8`}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
        </div>
        {hint && <p className={hintClass}>{hint}</p>}
      </div>
    );
  }

  if (type === "textarea") {
    return (
      <div>
        <label htmlFor={id} className={labelClass}>{label}</label>
        <textarea
          id={id}
          rows={field.rows ?? 3}
          value={value ?? ""}
          onChange={(e) => onChange({ [key]: e.target.value })}
          placeholder={placeholder}
          className={textareaClass}
        />
        {hint && <p className={hintClass}>{hint}</p>}
      </div>
    );
  }

  if (type === "number") {
    return (
      <div>
        <label htmlFor={id} className={labelClass}>{label}</label>
        <input
          id={id}
          type="number"
          step={field.step}
          min={field.min}
          max={field.max}
          value={value ?? ""}
          onChange={(e) => {
            const raw = e.target.value;
            onChange({ [key]: raw === "" ? null : Number.isFinite(Number(raw)) ? Number(raw) : 0 });
          }}
          className={inputClass}
        />
        {hint && <p className={hintClass}>{hint}</p>}
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input
        id={id}
        value={value ?? ""}
        onChange={(e) => onChange({ [key]: e.target.value })}
        placeholder={placeholder}
        className={inputClass}
      />
      {hint && <p className={hintClass}>{hint}</p>}
    </div>
  );
}

/* Settings of the selected card. The parent gives it a `key` = card id, so it starts fresh for every card. */
function NodeInspector({ node, onChange, onSetStart, onDelete }) {
  // local copy: typing shows at once, the card on the canvas gets the same change
  const [draft, setDraft] = useState(node.data);

  useEffect(() => {
    setDraft(node.data);
  }, [node.data]);

  const change = (patch, meta) => {
    setDraft((d) => ({ ...d, ...patch }));
    onChange(patch, meta);
  };

  const fields = (INSPECTOR_FIELDS[node.kind] ?? []).filter((f) => !f.show || f.show(draft));

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div>
        <label htmlFor="inspector-node-id" className={labelClass}>Node ID</label>
        <input
          id="inspector-node-id"
          readOnly
          value={node.id}
          className={`${inputClass} bg-slate-50 font-normal text-slate-500`}
        />
      </div>

      {fields.map((field) => (
        <Field key={field.key} field={field} data={draft} onChange={change} />
      ))}

      {/* start card */}
      <div className="rounded-lg border border-slate-200 p-3">
        <p className="text-[11px] font-semibold text-[#4A5565]">Is start node?</p>
        {node.isStart ? (
          <span className="mt-2 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
            This is the start node
          </span>
        ) : (
          <button
            type="button"
            onClick={onSetStart}
            className="mt-2 h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-[12px] font-medium text-[#0A0A0A] hover:bg-slate-100"
          >
            Set Start
          </button>
        )}
        <p className="mt-2 break-all text-[11px] text-slate-500">
          Current start: <b className="font-semibold text-[#0A0A0A]">{node.startId ?? "-"}</b>
        </p>
      </div>

      <button
        type="button"
        onClick={onDelete}
        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-red-500 text-[12px] font-semibold text-white transition hover:bg-red-600"
      >
        <Trash2 size={13} />
        Delete Node
      </button>
    </div>
  );
}

/**
 *  node        : the selected card { id, kind, data, isStart, startId } or null (nothing selected)
 *  onChange    : (patch, meta) the card data changed
 *  onSetStart  : make the selected card the start card
 *  onDelete    : delete the selected card
 *  onClose     : close button (drawer on mobile/tablet)
 */
export default function InspectorPanel({ node, onChange, onSetStart, onDelete, onClose }) {
  return (
    <aside className="flex min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-none bg-white shadow-[0_1px_6px_rgba(15,23,42,0.06)] lg:rounded-2xl">
      {/* title + close */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#0A0A0A]">
            <img src={inspectorIcon} alt="" className="h-7 w-7 shrink-0" />
            Inspector
          </h3>
          <p className="mt-0.5 truncate pl-9 text-[11px] text-slate-500">
            {node ? `Selected: ${node.kind} • ${node.id}` : "No card selected"}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close inspector" className="text-slate-600 hover:text-slate-900">
          <X size={14} />
        </button>
      </div>

      {node ? (
        <NodeInspector key={node.id} node={node} onChange={onChange} onSetStart={onSetStart} onDelete={onDelete} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <MousePointerClick size={22} className="text-slate-400" />
          <p className="text-[12px] text-slate-500">Click a card on the canvas to see and edit its settings.</p>
        </div>
      )}
    </aside>
  );
}