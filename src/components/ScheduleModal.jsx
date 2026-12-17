import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import ScheduleTemplateTab from "./ScheduleTemplateTab";
import ScheduleReminderTab from "./ScheduleReminderTab";
import ScheduleTodoTab from "./ScheduleTodoTab";

const tabs = [
  { id: "template", label: "Template" },
  { id: "reminder", label: "Reminder" },
  { id: "todo", label: "To-do" },
];

const empty = {
  template: { datetime: "", templateId: "", notes: "" },
  reminder: { recipients: "", channel: "Email", description: "" },
  todo: { datetime: "", assignee: "", description: "" },
};

const tabBtn = (active) =>
  `h-8 flex-1 rounded-full text-xs font-semibold transition xl:h-9 xl:text-[13px] ${
    active ? "bg-[#0A6BFB] text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
  }`;

/**
 * "Schedule" modal: Template / Reminder / To-do tabs, each tab is its own component.
 * Layout: title + tabs (fixed top), tab content (scrolls), Done button (fixed bottom),
 * so "Done" is always visible, also on small phones.
 *
 *  open        : boolean
 *  onClose     : outside click / Esc
 *  onDone({ tab, values }) : "Done" click
 *  stepLabel   : small gray text above the card (desktop only)
 */
export default function ScheduleModal({ open, onClose, onDone, stepLabel = "Step 2: Follow-Up Details" }) {
  const [tab, setTab] = useState("template");
  const [values, setValues] = useState(empty);
  const [saving, setSaving] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setTab("template");
    setValues(empty);
    setSaving(false);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const handleDone = async () => {
    setSaving(true);
    try {
      // TODO(API): call a different endpoint per tab
      // template => POST /followups/template, reminder => POST /followups/reminder, todo => POST /followups/todo
      await onDone?.({ tab, values: values[tab] });
      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  const tabProps = {
    value: values[tab],
    onChange: (next) => setValues((v) => ({ ...v, [tab]: next })),
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-3 xl:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className="w-[380px] max-w-full">
        {stepLabel && (
          <p className="mb-2 hidden px-1 text-xs font-medium text-slate-300 xl:block">{stepLabel}</p>
        )}

        <div
          role="dialog"
          aria-modal="true"
          className="flex max-h-[88dvh] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_40px_rgba(15,23,42,0.2)] xl:max-h-[85vh]"
        >
          {/* top: title + tabs (stay in place) */}
          <div className="shrink-0 px-4 pb-3 pt-4 xl:px-5 xl:pt-5">
            <h2 className="text-base font-semibold text-slate-900 xl:text-lg">Schedule</h2>

            <div className="mt-3 flex gap-2 xl:mt-4">
              {tabs.map((t) => (
                <button key={t.id} type="button" onClick={() => setTab(t.id)} className={tabBtn(tab === t.id)}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* middle: only this part scrolls */}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-1 [scrollbar-width:none] xl:px-5 [&::-webkit-scrollbar]:hidden">
            {tab === "template" && <ScheduleTemplateTab {...tabProps} />}
            {tab === "reminder" && <ScheduleReminderTab {...tabProps} />}
            {tab === "todo" && <ScheduleTodoTab {...tabProps} />}
          </div>

          {/* bottom: Done (always visible) */}
          <div className="shrink-0 px-4 pb-4 pt-3 xl:px-5 xl:pb-5 xl:pt-4">
            <button
              type="button"
              onClick={handleDone}
              disabled={saving}
              className="h-10 w-full rounded-lg bg-[#0A6BFB] text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60 xl:h-11"
            >
              {saving ? "Saving..." : "Done"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}