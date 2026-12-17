import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

import { ALL_CHANNEL_IDS } from "../utils/channels";

/* ---------------- WhatsApp Glyph (Figma Match) ---------------- */
function WhatsAppGlyph({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="16" fill="#25D366" />
      <path
        d="M23.12 8.85a9.95 9.95 0 0 0-14.92 12.39L7 25l3.86-1.18a9.96 9.96 0 0 0 12.26-14.97zM16 23.9a7.87 7.87 0 0 1-4.01-1.1l-.29-.17-2.98.91.93-2.9-.19-.31A7.88 7.88 0 1 1 16 23.9zm4.33-5.91c-.24-.12-1.41-.7-1.63-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.92-1.19-.71-.63-1.19-1.42-1.33-1.66-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.19-.47-.39-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2.01s.86 2.33.98 2.49c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.11.16 1.52.1.46-.07 1.41-.58 1.61-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function ChatGlyph({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3.2c-5 0-9 3.4-9 7.6 0 2.1 1 4 2.6 5.4L4.6 20.6l4.4-2c1 .3 2 .4 3 .4 5 0 9-3.4 9-7.6S17 3.2 12 3.2z"
        fill="#F3F4F6"
        stroke="#8B8F98"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="11" r="1.1" fill="#6B7280" />
      <circle cx="12" cy="11" r="1.1" fill="#6B7280" />
      <circle cx="16" cy="11" r="1.1" fill="#6B7280" />
    </svg>
  );
}

function ChannelIcon({ id, size = 32 }) {
  if (id === "chat") return <ChatGlyph size={size} />;
  return <WhatsAppGlyph size={size} />;
}

const channels = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "chat", label: "Chat" },
];

const countLabel = (count) => (count > 99 ? "99+" : count);

export default function ChannelSelect({
  channel,
  onChannelChange,
  unread = {},
  allowedChannels = ALL_CHANNEL_IDS, // channel ids the user may use; only these are listed
}) {
  const [internal, setInternal] = useState("whatsapp");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  // Only the assigned channels are shown (all of them when the list is empty, so the dropdown is never empty)
  const filtered = channels.filter((c) => allowedChannels.includes(c.id));
  const options = filtered.length > 0 ? filtered : channels;
  const single = options.length === 1; // one channel => nothing to choose, so no dropdown

  const current = channel ?? (options.some((c) => c.id === internal) ? internal : options[0].id);
  const count = unread?.[current] ?? 0;

  const select = (id) => {
    setInternal(id);
    onChannelChange?.(id);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const iconWithBadge = (
    <div className="relative flex items-center justify-center [&>svg]:h-7 [&>svg]:w-7 md:[&>svg]:h-8 md:[&>svg]:w-8">
      <ChannelIcon id={current} size={32} />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#F7FAFC]">
          {countLabel(count)}
        </span>
      )}
    </div>
  );

  // Only one channel assigned: just the icon (with its unread badge), no arrow and no click
  if (single) {
    return (
      <div className="relative shrink-0">
        <div
          title={options[0].label}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCE4EC] bg-[#F7FAFC] md:h-[48px] md:w-[48px]"
        >
          {iconWithBadge}
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative shrink-0">
      {/* mobile: 40px high, 74px wide. desktop (md+): 48px high, 86px wide (as before) */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-10 w-[74px] items-center justify-between rounded-full border border-[#DCE4EC] bg-[#F7FAFC] pl-1.5 pr-3 transition-colors hover:bg-[#F0F4F8] md:h-[48px] md:w-[86px] md:pl-2 md:pr-3.5"
      >
        {iconWithBadge}
        <ChevronDown
          size={18}
          strokeWidth={2.2}
          className={`h-4 w-4 text-[#516281] transition-transform duration-200 md:h-[18px] md:w-[18px] ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* mobile: opens aligned to the right edge so it never goes off screen */}
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-[calc(100%+6px)] z-30 w-[200px] overflow-hidden rounded-2xl border border-[#D5DCEA] bg-white p-1 shadow-lg md:left-0 md:right-auto"
        >
          {options.map((c) => {
            const active = c.id === current;
            const optionCount = unread?.[c.id] ?? 0;
            return (
              <li key={c.id} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => select(c.id)}
                  className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[14px] text-[#0F1B3D] transition-colors hover:bg-[#F0F4F8] ${
                    active ? "bg-[#F0F4F8] font-semibold" : "font-medium"
                  }`}
                >
                  <ChannelIcon id={c.id} size={26} />
                  <span className="flex-1">{c.label}</span>
                  {optionCount > 0 && (
                    <span className="flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold leading-none text-white">
                      {countLabel(optionCount)}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}