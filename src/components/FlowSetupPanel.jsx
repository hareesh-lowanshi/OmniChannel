import { useState } from "react";
import {
  ArrowRightLeft,
  Bell,
  Bot,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Command,
  FileText,
  Headphones,
  HelpCircle,
  Info,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  MessageSquare,
  MoreHorizontal,
  Send,
  Sparkles,
  Variable,
  Webhook,
} from "lucide-react";

import { FLOW_CHANNEL_OPTIONS } from "../utils/flows";

// must match STEP_DRAG_TYPE in WorkflowCanvas
const STEP_DRAG_TYPE = "application/x-flow-step";

const SERVERS = ["US-East", "US-West", "EU-Central", "Asia-South"];

// type must match a card type of the flow JSON: message | openai | handoff
// type must match a key of nodeTypes in WorkflowCanvas (and NODE_DEFAULTS in flowJson)
const FLOW_STEPS = [
  { type: "message", label: "Message", Icon: MessageSquare },
  { type: "question", label: "Question", Icon: HelpCircle },
  { type: "choice", label: "Choice", Icon: ListChecks },
  { type: "openai", label: "OpenAI reply", Icon: Bot },
  { type: "gemini", label: "Gemini reply", Icon: Sparkles },
  { type: "prompt", label: "Prompt", Icon: Command },
  { type: "set_variable", label: "Set Variable", Icon: Variable },
  { type: "webhook", label: "Webhook", Icon: Webhook },
  { type: "whatsapp", label: "WhatsApp", Icon: MessageCircle },
  { type: "notification", label: "Notification", Icon: Bell },
  { type: "flow_switch", label: "Go To Flow", Icon: ArrowRightLeft },
  { type: "email_send", label: "Email Send", Icon: Send },
  { type: "email_template", label: "Email Template", Icon: FileText },
  { type: "handoff", label: "Hand off to agent", Icon: Headphones },
];

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-medium text-[#0A0A0A] " +
  "placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";
const labelClass = "mb-1 block text-[12px] font-normal text-[#4A5565]";

const DEFAULT_META = { name: "", flowType: "WEB", isActive: false };

/* Small on/off switch: blue when on, dark when off */
function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[18px] w-[30px] shrink-0 rounded-full transition-colors ${
        checked ? "bg-[#0A6BFB]" : "bg-[#0A0A0A]"
      }`}
    >
      <span
        className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-all ${
          checked ? "left-[14px]" : "left-[2px]"
        }`}
      />
    </button>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[12px] font-medium text-[#0A0A0A]">{label}</span>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

/**
 *  meta         : { name, flowType, isActive } of the workflow (saved with the Save button)
 *  onMetaChange : called with the changed part, e.g. { name: "Welcome" }
 *  onClose      : mobile/tablet drawer close button ( < ), hidden on lg+
 *  onAddStep    : called with { type } when an "Add Flow steps" button is clicked
 *                 (dragging a step onto the canvas works without this prop)
 */
export default function FlowSetupPanel({ meta = DEFAULT_META, onMetaChange, onClose, onAddStep }) {
  const [open, setOpen] = useState(true);
  const [description, setDescription] = useState("");
  const [settings, setSettings] = useState({ system: true, storage: false, autoSwitch: false });
  const [server, setServer] = useState(SERVERS[0]);

  const setSetting = (key) => (value) => setSettings((p) => ({ ...p, [key]: value }));

  return (
    <aside className="flex min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-none bg-white shadow-[0_1px_6px_rgba(15,23,42,0.06)] lg:rounded-2xl">
      {/* title + buttons */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3.5">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#0A0A0A]">
          {/* mobile only icon */}
          <LayoutGrid size={18} className="shrink-0 text-[#0A6BFB] lg:hidden" />
          Flow Setup
        </h3>

        {/* mobile/tablet: close drawer */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close flow setup"
          className="text-slate-900 hover:text-slate-600 lg:hidden"
        >
          <ChevronLeft size={18} />
        </button>

        {/* desktop: collapse / expand */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Collapse flow setup" : "Expand flow setup"}
          aria-expanded={open}
          className="hidden text-slate-700 hover:text-slate-900 lg:block"
        >
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {open && (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* flow details */}
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-[#0A0A0A]">Flow Details</p>
            <MoreHorizontal size={16} className="text-slate-600" />
          </div>

          <div className="mt-3 space-y-3">
            <div>
              <label htmlFor="flow-name" className={labelClass}>Name</label>
              <input
                id="flow-name"
                name="name"
                value={meta.name}
                onChange={(e) => onMetaChange?.({ name: e.target.value })}
                placeholder="Workflow name"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="flow-channel" className={labelClass}>Channel</label>
              <div className="relative">
                <select
                  id="flow-channel"
                  value={meta.flowType}
                  onChange={(e) => onMetaChange?.({ flowType: e.target.value })}
                  className={`${inputClass} appearance-none pr-8`}
                >
                  {FLOW_CHANNEL_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <div>
              <label htmlFor="flow-description" className={labelClass}>Description</label>
              <input
                id="flow-description"
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add some...."
                className={inputClass}
              />
            </div>

            <ToggleRow
              label="Publish Flow"
              checked={Boolean(meta.isActive)}
              onChange={(value) => onMetaChange?.({ isActive: value })}
            />
          </div>

          {/* notification settings */}
          <p className="mt-5 text-[13px] font-semibold text-[#0A0A0A]">Notification</p>
          <div className="mt-3 space-y-3">
            <ToggleRow label="System" checked={settings.system} onChange={setSetting("system")} />
            <ToggleRow label="Storage" checked={settings.storage} onChange={setSetting("storage")} />

            <div>
              <label htmlFor="flow-server" className={labelClass}>Servers</label>
              <div className="relative">
                <select
                  id="flow-server"
                  value={server}
                  onChange={(e) => setServer(e.target.value)}
                  className={`${inputClass} appearance-none pr-8`}
                >
                  {SERVERS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <ToggleRow label="Automatic Switch" checked={settings.autoSwitch} onChange={setSetting("autoSwitch")} />
          </div>

          {/* flow step shortcuts: click to add a card to the canvas */}
          <p className="mt-5 text-[13px] font-semibold text-[#0A0A0A]">Add Flow steps</p>
          <div className="mt-3 space-y-2">
            {FLOW_STEPS.map(({ type, label, Icon }) => (
              <button
                key={type}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(STEP_DRAG_TYPE, JSON.stringify({ type }));
                  e.dataTransfer.effectAllowed = "move";
                }}
                onClick={() => onAddStep?.({ type })}
                className="flex h-10 w-full cursor-grab items-center gap-2.5 active:cursor-grabbing rounded-lg border border-slate-200 bg-white px-3 text-left text-[12px] font-medium text-[#0A0A0A] transition hover:bg-slate-50 active:bg-slate-100"
              >
                <Icon size={14} className="shrink-0 text-slate-600" />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* footer: mobile = centered blue link, desktop = text + info icon */}
      <div className="mx-4 flex shrink-0 items-center justify-center border-t border-slate-200 py-4 text-[12px] font-semibold text-[#0A6BFB] lg:mx-0 lg:justify-between lg:border-slate-100 lg:px-4 lg:py-3 lg:font-medium lg:text-[#0A0A0A]">
        <span className="lg:hidden">Learn how to build your workflow</span>
        <span className="hidden lg:inline">Learn more to build your workflow</span>
        <Info size={14} className="hidden text-slate-500 lg:block" />
      </div>
    </aside>
  );
}