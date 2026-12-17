import { useEffect, useState } from "react";
import { ChevronDown, LogIn, LogOut, Pause, Play } from "lucide-react";

const dot = { away: "bg-orange-400", ready: "bg-green-500" };
const pad = (n) => String(n).padStart(2, "0");
const formatTime = (total) =>
  `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;

// One shared look for every control in the bar, so they all have the SAME height, radius, border and font.
const CONTROL = "box-border h-[30px] shrink-0 rounded-lg border text-[12px] font-medium leading-none";

// White boxes (status pill, dropdowns): grey border
const BOX = `${CONTROL} border-slate-200 bg-white text-slate-800`;

// Coloured buttons: transparent border keeps the size equal to the boxes
const BTN = `${CONTROL} inline-flex items-center justify-center gap-1.5 border-transparent px-3 text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60`;

const ICON = "h-3.5 w-3.5 shrink-0";

// Native <select> with a chevron icon on the right
function Select({ value, onChange, disabled, placeholder, options, className = "" }) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <select
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        className={`${BOX} w-full appearance-none pl-2.5 pr-7 font-normal outline-none focus:border-[#0A6BFB] disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500"
      />
    </div>
  );
}

/**
 *  layout         : "inline" (default, one wrapping row: page heading on tablet / desktop)
 *                   | "stacked" (full width, 3 compact rows: the mobile nav drawer)
 *
 *  status         : "away" | "ready"  (Resume button while away, Pause button while ready)
 *  busy           : true => Pause / Resume button shows "Please wait..." and is disabled
 *  onResume()     : Resume click
 *  onPause()      : Pause click (the page sends the selected pause code)
 *
 *  pauseCodes     : [{ id, name, code }]
 *  pauseCodeId    : selected pause code id (controlled by the page)
 *  onPauseCodeChange(id)
 *
 *  queues         : [{ id, name, label, loggedIn: true | false | null }]
 *  queueId        : selected queue id (controlled by the page)
 *  onQueueChange(id)
 *  queueBusy      : true => Login / Logout button is disabled while the request runs
 *  onQueueLogin() / onQueueLogout()
 */
export default function AgentStatusBar({
  layout = "inline",
  status = "away",
  initialSeconds = 0,
  busy = false,
  onResume,
  onPause,
  pauseCodes = [],
  pauseCodeId = "",
  onPauseCodeChange,
  queues = [],
  queueId = "",
  onQueueChange,
  queueBusy = false,
  onQueueLogin,
  onQueueLogout,
}) {
  const stacked = layout === "stacked";
  const isAway = status === "away";

  // The timer runs ONLY while the agent is away (after login or after Pause).
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    setSeconds(initialSeconds);
    if (!isAway) return undefined;

    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [isAway, initialSeconds]);

  const shownSeconds = isAway ? seconds : initialSeconds;

  const selectedQueue = queues.find((q) => String(q.id) === String(queueId)) ?? null;
  const loggedIn = selectedQueue?.loggedIn;

  const pauseOptions = pauseCodes.map((p) => ({ value: String(p.id), label: p.name }));
  const queueOptions = queues.map((q) => ({ value: String(q.id), label: q.label }));

  /* ---- the pieces (arranged below depending on the layout) ---- */

  // Paused / Ready + timer
  const statusPill = (
    <div className={`${BOX} flex items-center gap-2 whitespace-nowrap px-2.5 ${stacked ? "min-w-0 flex-1" : ""}`}>
      <span className={`h-2 w-2 shrink-0 rounded-full ${dot[status] ?? dot.away}`} />
      <span className="text-slate-900">{isAway ? "Paused" : "Ready"}</span>
      <span className="font-normal tabular-nums text-slate-500">{formatTime(shownSeconds)}</span>
    </div>
  );

  // Pause code dropdown: can be changed only while the agent is ready (before Pause)
  const pauseSelect = (
    <Select
      className={stacked ? "w-full" : "w-[159px] max-w-full"}
      value={pauseCodeId}
      onChange={onPauseCodeChange}
      disabled={isAway || busy}
      placeholder="Select Pause Code"
      options={pauseOptions}
    />
  );

  // Resume / Pause
  const statusButton = (
    <button
      type="button"
      onClick={isAway ? onResume : onPause}
      disabled={busy}
      className={`${BTN} min-w-[88px] ${
        isAway ? "bg-[#0A6BFB] hover:bg-blue-700" : "bg-orange-500 hover:bg-orange-600"
      }`}
    >
      {busy ? (
        "Please wait..."
      ) : isAway ? (
        <>
          <Play className={ICON} /> Resume
        </>
      ) : (
        <>
          <Pause className={ICON} /> Pause
        </>
      )}
    </button>
  );

  // Queue dropdown
  const queueSelect = (
    <Select
      className={stacked ? "min-w-0 flex-1" : "w-[159px] max-w-full"}
      value={queueId}
      onChange={onQueueChange}
      disabled={queueBusy}
      placeholder="Select Queue"
      options={queueOptions}
    />
  );

  // "Logged In" / "Logged Out" text (inline layout only: in the drawer the dropdown label already says it)
  const queueStatus =
    !stacked && selectedQueue ? (
      loggedIn === true ? (
        <span className="text-[12px] font-medium text-green-600">Logged In</span>
      ) : loggedIn === false ? (
        <span className="text-[12px] font-medium text-red-500">Logged Out</span>
      ) : null
    ) : null;

  // Queue Login / Logout (only after a queue is selected)
  const queueButton = selectedQueue ? (
    loggedIn === true ? (
      <button
        type="button"
        onClick={onQueueLogout}
        disabled={queueBusy}
        className={`${BTN} min-w-[88px] bg-red-500 hover:bg-red-600`}
      >
        {queueBusy ? (
          "Please wait..."
        ) : (
          <>
            <LogOut className={ICON} /> Logout
          </>
        )}
      </button>
    ) : (
      <button
        type="button"
        onClick={onQueueLogin}
        disabled={queueBusy}
        className={`${BTN} min-w-[88px] bg-green-500 hover:bg-green-600`}
      >
        {queueBusy ? (
          "Please wait..."
        ) : (
          <>
            <LogIn className={ICON} /> Login
          </>
        )}
      </button>
    )
  ) : null;

  /* ---- layouts ---- */

  // Drawer: 3 rows, every row is full width, so nothing can overflow the 390px panel
  if (stacked) {
    return (
      <div className="flex w-full flex-col gap-2">
        <div className="flex items-center gap-2">
          {statusPill}
          {statusButton}
        </div>
        {pauseSelect}
        <div className="flex items-center gap-2">
          {queueSelect}
          {queueButton}
        </div>
      </div>
    );
  }

  // Page heading (tablet / desktop): one row that wraps if there is not enough space
  return (
    <div className="flex flex-wrap items-center gap-2">
      {statusPill}
      {pauseSelect}
      {statusButton}
      {queueSelect}
      {queueStatus}
      {queueButton}
    </div>
  );
}