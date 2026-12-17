import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRightLeft,
  Bell,
  Bot,
  Command,
  FileText,
  Headphones,
  HelpCircle,
  ListChecks,
  MessageCircle,
  MessageSquare,
  Send,
  Sparkles,
  Variable,
  Webhook,
} from "lucide-react";

const STEPS = [
  "Name your workflow and pick a channel in Flow Setup.",
  "Add cards from Flow Setup and join them dot to dot.",
  "Click a card to edit its settings in the Inspector.",
  "Press Save to create the workflow.",
];

// same cards as the Flow Setup panel (the description shows when the chip is hovered)
const CARD_TYPES = [
  { label: "Message", text: "Send a text reply", Icon: MessageSquare, tone: "text-blue-600" },
  { label: "Question", text: "Ask and save the answer", Icon: HelpCircle, tone: "text-indigo-600" },
  { label: "Choice", text: "Let the user pick an option", Icon: ListChecks, tone: "text-teal-600" },
  { label: "OpenAI", text: "AI reply with OpenAI", Icon: Bot, tone: "text-violet-600" },
  { label: "Gemini", text: "AI reply with Gemini", Icon: Sparkles, tone: "text-purple-600" },
  { label: "Prompt", text: "Build a prompt from variables", Icon: Command, tone: "text-sky-600" },
  { label: "Set Variable", text: "Store a value to use later", Icon: Variable, tone: "text-amber-600" },
  { label: "Webhook", text: "Call an external API", Icon: Webhook, tone: "text-fuchsia-600" },
  { label: "WhatsApp", text: "Template, buttons, list and more", Icon: MessageCircle, tone: "text-green-600" },
  { label: "Notification", text: "Notify agents or managers", Icon: Bell, tone: "text-yellow-600" },
  { label: "Go To Flow", text: "Switch to another workflow", Icon: ArrowRightLeft, tone: "text-rose-600" },
  { label: "Email Send", text: "Reply on the email thread", Icon: Send, tone: "text-cyan-600" },
  { label: "Email Template", text: "Send a saved email template", Icon: FileText, tone: "text-cyan-700" },
  { label: "Handoff", text: "Transfer to a human agent", Icon: Headphones, tone: "text-orange-600" },
];

// only shortcuts that work in the designer
const SHORTCUTS = [
  { keys: ["Delete", "Backspace"], text: "Delete selected" },
  { keys: ["Scroll"], text: "Zoom" },
  { keys: ["Drag"], text: "Move canvas" },
];

function SectionLabel({ children }) {
  return <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{children}</h3>;
}

/**
 * Welcome guide of the Flow Designer, shown on a new workflow.
 *
 *  onClose(doNotShowAgain) : called when the guide is closed (Get Started, Esc or a click outside);
 *                            doNotShowAgain = the state of the checkbox
 */
export default function FlowWelcomeModal({ onClose }) {
  const [dontShow, setDontShow] = useState(false);
  const buttonRef = useRef(null);

  // always holds the latest checkbox state, so Esc and the outside click save it too
  const closeRef = useRef(null);
  closeRef.current = () => onClose?.(dontShow);

  useEffect(() => {
    buttonRef.current?.focus();

    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/45 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && closeRef.current?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="flow-welcome-title"
        className="flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(15,23,42,0.22)]"
      >
        {/* title */}
        <div className="flex shrink-0 items-center gap-3 px-6 pb-4 pt-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A6BFB] to-[#4C9AFF] text-white shadow-[0_4px_10px_rgba(10,107,251,0.3)]">
            <Sparkles size={19} />
          </span>
          <div className="min-w-0">
            <h2 id="flow-welcome-title" className="text-[17px] font-bold leading-tight text-slate-900">
              Welcome to AI Flow Designer
            </h2>
            <p className="mt-0.5 text-[12.5px] text-slate-500">Create powerful AI chatbot workflows with ease</p>
          </div>
        </div>

        {/* content (scrolls only when the screen is very small) */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto border-t border-slate-100 px-6 py-5">
          <section>
            <SectionLabel>Getting started</SectionLabel>
            <ol className="space-y-2">
              {STEPS.map((text, index) => (
                <li key={text} className="flex items-start gap-2.5 text-[13px] leading-5 text-slate-600">
                  <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-[#0A6BFB]">
                    {index + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <SectionLabel>Card types</SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {CARD_TYPES.map(({ label, text, Icon, tone }) => (
                <span
                  key={label}
                  title={text}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 text-[12px] font-medium text-slate-700"
                >
                  <Icon size={13} className={tone} />
                  {label}
                </span>
              ))}
            </div>
          </section>

          <section>
            <SectionLabel>Shortcuts</SectionLabel>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {SHORTCUTS.map(({ keys, text }) => (
                <li key={text} className="flex items-center gap-2 text-[12px] text-slate-600">
                  <span className="flex items-center gap-1">
                    {keys.map((key, index) => (
                      <Fragment key={key}>
                        {index > 0 && <span className="text-slate-300">/</span>}
                        <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-[0_1px_0_rgba(15,23,42,0.08)]">
                          {key}
                        </kbd>
                      </Fragment>
                    ))}
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* checkbox + button (always visible) */}
        <div className="shrink-0 border-t border-slate-100 px-6 pb-5 pt-4">
          <label className="flex w-fit cursor-pointer select-none items-center gap-2 text-[13px] text-slate-600">
            <input
              type="checkbox"
              checked={dontShow}
              onChange={(e) => setDontShow(e.target.checked)}
              className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#0A6BFB]"
            />
            Do not show again
          </label>

          <button
            ref={buttonRef}
            type="button"
            onClick={() => closeRef.current?.()}
            className="mt-3 h-10 w-full rounded-lg bg-[#0A6BFB] text-[13px] font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}