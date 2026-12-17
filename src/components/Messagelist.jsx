import { useEffect, useRef } from "react";
import Bubble from "./Bubble";
import chatBg from "../assets/chat-bg.png";

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

// "Today" | "Yesterday" | "29 October 2026"
function dayLabel(value) {
  const d = value ? new Date(value) : new Date();
  const diff = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default function MessageList({ messages }) {
  const boxRef = useRef(null);

  // Scroll to the bottom when a chat opens or a new message arrives
  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  let lastLabel = "";

  return (
    <div
      ref={boxRef}
      className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-3 [scrollbar-width:none] xl:px-5 xl:py-5 [&::-webkit-scrollbar]:hidden"
      style={{ backgroundColor: "#E5DDD5", backgroundImage: `url(${chatBg})` }}
    >
      {messages.map((m) => {
        // A message that is still being sent has no date yet => it belongs to today
        const label = dayLabel(m.createdAt);
        const showDay = label !== lastLabel;
        lastLabel = label;

        return (
          <div key={m.id} className="flex flex-col gap-2">
            {showDay && (
              <span className="my-1 self-center rounded-lg bg-white/90 px-3 py-1 text-[11px] font-medium text-slate-500 shadow-sm">
                {label}
              </span>
            )}
            <Bubble m={m} />
          </div>
        );
      })}
    </div>
  );
}