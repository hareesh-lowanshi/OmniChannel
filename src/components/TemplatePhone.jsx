import { LayoutGrid, Mic, Phone, Smile } from "lucide-react";
import { chatPattern } from "./chatPattern";
import previewIcon from "../assets/whatsapp-preview-icon.svg";
import { fillPlaceholders } from "../utils/waTemplates";

const BODY_PLACEHOLDER = "Template body preview";

const buttonClass =
  "rounded-lg bg-white py-1.5 text-center text-[11px] font-medium text-[#0A6BFB] shadow-sm";

// The template message bubble: header + body + footer, with the buttons below it
function TemplateBubble({ t }) {
  const showMedia = ["IMAGE", "VIDEO", "DOCUMENT"].includes(t.headerType);
  const buttons = t.buttons ?? [];

  return (
    <>
      <div className="max-w-full rounded-lg rounded-tl-none bg-white p-2 shadow-sm">
        {showMedia &&
          (t.headerType === "IMAGE" && t.headerMediaUrl ? (
            <img src={t.headerMediaUrl} alt="" className="mb-1.5 w-full rounded-md object-cover" />
          ) : (
            // no image available (video / document / not chosen yet): show a placeholder
            <div className="mb-1.5 flex h-16 items-center justify-center rounded-md bg-slate-100 text-[10px] capitalize text-slate-400">
              {t.headerType.toLowerCase()}
            </div>
          ))}

        {t.headerType === "TEXT" && t.headerText && (
          <p className="mb-1 break-words text-[12px] font-semibold text-slate-900">
            {fillPlaceholders(t.headerText)}
          </p>
        )}

        {/* whitespace-pre-wrap keeps the line breaks of the template body */}
        <p
          className={`whitespace-pre-wrap break-words text-[11px] leading-[1.5] ${
            t.body ? "text-slate-900" : "text-slate-400"
          }`}
        >
          {t.body ? fillPlaceholders(t.body) : BODY_PLACEHOLDER}
        </p>

        {t.footer && (
          <p className="mt-1.5 break-words text-[9px] text-slate-400">{fillPlaceholders(t.footer)}</p>
        )}
      </div>

      {(buttons.length > 0 || t.hasCallPermission) && (
        <div className="space-y-1">
          {buttons.map((b, i) => (
            <div key={`${b.text}-${i}`} className={buttonClass}>
              {b.text || "Button"}
            </div>
          ))}
          {t.hasCallPermission && <div className={buttonClass}>Allow call permission</div>}
        </div>
      )}
    </>
  );
}

/**
 * WhatsApp phone-frame mockup that shows one template message.
 *
 *  template       : { headerType, headerText, headerMediaUrl, body, footer, buttons, hasCallPermission }
 *  className      : width of the phone (Tailwind class, default "w-[260px]")
 *  chatClassName  : height of the chat area (Tailwind class, default "h-[300px]")
 *  showCallButton : false => the blue call button in the input bar is hidden (default true)
 */
export default function TemplatePhone({
  template,
  className = "w-[260px]",
  chatClassName = "h-[300px]",
  showCallButton = true,
}) {
  return (
    <div
      className={`mx-auto overflow-hidden rounded-[22px] border-4 border-slate-900 bg-white shadow-lg ${className}`}
    >
      {/* header */}
      <div className="flex items-center gap-2 bg-[#075E54] px-3 py-2.5 text-white">
        <img src={previewIcon} alt="" className="h-5 w-5 shrink-0 object-contain" />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[12px] font-semibold">WhatsApp Preview</p>
          <p className="truncate text-[9px] text-white/80">Template Message</p>
        </div>
      </div>

      {/* chat area */}
      <div
        className={`flex flex-col gap-1.5 overflow-y-auto px-2.5 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${chatClassName}`}
        style={{ backgroundColor: "#E5DDD5", backgroundImage: chatPattern }}
      >
        <TemplateBubble t={template} />
      </div>

      {/* input bar (mockup only, not functional) */}
      <div className="flex items-center gap-1.5 bg-white px-2 py-2">
        <LayoutGrid size={14} className="shrink-0 text-[#0A6BFB]" />
        <div className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5">
          <span className="min-w-0 flex-1 truncate text-[10px] text-slate-400">Type Message...</span>
          <Smile size={12} className="shrink-0 text-slate-400" />
        </div>
        {showCallButton && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0A6BFB] text-white">
            <Phone size={11} />
          </span>
        )}
        <Mic size={14} className="shrink-0 text-slate-400" />
      </div>
    </div>
  );
}