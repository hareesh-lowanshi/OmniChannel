import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mic, MicOff, Phone, PhoneOff } from "lucide-react";

/**
 * Screen shown after the call connects: number + "Ongoing Call.." + Mute/End Call.
 * Below xl: floating card at the top-right under the chat header (chat stays visible and usable).
 * xl+: centered modal with overlay (as before).
 *
 *  open        : boolean
 *  number      : the number currently being called
 *  extension   : agent number shown in the blue pill (default "6007")
 *  onEndCall   : red button (ends the call and closes the modal)
 */
export default function OngoingCallModal({ open, number, extension = "6007", onEndCall }) {
  const [muted, setMuted] = useState(false);
  const closeRef = useRef(onEndCall);
  closeRef.current = onEndCall;

  useEffect(() => {
    if (open) setMuted(false);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && closeRef.current?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[110] flex items-start justify-end p-3 pt-[60px] xl:pointer-events-auto xl:items-center xl:justify-center xl:bg-slate-900/50 xl:p-4">
      <div className="pointer-events-auto w-[240px] max-w-full xl:w-[300px]">
        {/* ongoing call pill, floating above the card */}
        <div className="mb-3 ml-auto flex h-11 w-fit items-center gap-2 rounded-full bg-[#0A6BFB] px-4 text-white shadow-[0_8px_20px_rgba(10,107,251,0.35)] xl:mx-auto">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
          <Phone size={15} />
          <span className="text-[13px] font-semibold leading-tight">
            {extension}
            <br />
            <span className="text-[11px] font-normal opacity-90">Ongoing</span>
          </span>
        </div>

        <div
          role="dialog"
          aria-modal="true"
          className="rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgba(15,23,42,0.2)] xl:p-5"
        >
          <div className="rounded-xl bg-blue-50/60 px-4 py-6 text-center xl:py-8">
            <p className="text-lg font-semibold text-slate-900 xl:text-xl">{number}</p>
            <p className="mt-2 text-sm font-medium text-[#0A6BFB]">Ongoing Call..</p>
          </div>

          <div className="mt-4 flex justify-center gap-5 xl:mt-5">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute" : "Mute"}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#4F46E5] text-white hover:bg-indigo-700 xl:h-14 xl:w-14"
            >
              {muted ? <MicOff size={22} /> : <Mic size={22} />}
            </button>
            <button
              type="button"
              onClick={onEndCall}
              aria-label="End call"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 xl:h-14 xl:w-14"
            >
              <PhoneOff size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}