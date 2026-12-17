import { useEffect, useRef, useState } from "react";
import { Phone } from "lucide-react";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

/**
 * Keypad card opened by the floating call button.
 * Mobile: bottom-right above the input bar. xl+: bottom-right of the page (as before).
 *
 *  open           : boolean
 *  onClose        : outside click / Esc
 *  onCall(number) : green call button
 *  initialNumber  : initial value of the Number field
 */
export default function DialpadModal({ open, onClose, onCall, initialNumber = "" }) {
  const [number, setNumber] = useState(initialNumber);
  const cardRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) setNumber(initialNumber);
  }, [open, initialNumber]);

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    const onOutside = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) closeRef.current?.();
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onOutside);
    };
  }, [open]);

  if (!open) return null;

  const press = (k) => setNumber((n) => n + k);

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label="Dialpad"
      className="fixed bottom-[84px] right-3 z-40 max-h-[calc(100dvh-7rem)] w-[240px] overflow-y-auto rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.18)] [scrollbar-width:none] xl:bottom-[40px] xl:right-[44px] xl:max-h-[calc(100vh-5rem)] xl:w-[261px] [&::-webkit-scrollbar]:hidden"
    >
      <label htmlFor="dial-number" className="mb-1.5 block text-xs font-medium text-slate-500">
        Number
      </label>
      <input
        id="dial-number"
        value={number}
        onChange={(e) => setNumber(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && number.trim() && onCall?.(number)}
        placeholder="+91 XXXXXXXXXX"
        className="h-10 w-full rounded-lg border border-[#D4D7E3] bg-white px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />

      <div className="mt-4 grid grid-cols-3 gap-x-3 gap-y-3 xl:gap-y-3.5">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            className="mx-auto flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#0A6BFB] text-lg font-semibold text-white hover:bg-blue-700 xl:h-14 xl:w-14 xl:text-xl"
          >
            {k}
          </button>
        ))}
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => onCall?.(number)}
          disabled={!number.trim()}
          aria-label="Call"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white hover:bg-green-600 disabled:opacity-60"
        >
          <Phone size={20} />
        </button>
      </div>
    </div>
  );
}