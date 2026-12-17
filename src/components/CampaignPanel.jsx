import { useRef } from "react";
import { Check, ChevronDown, ChevronUp, Clock, Trash2 } from "lucide-react";

const labelClass = "mb-1.5 block text-[12px] text-slate-600";
const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

// max is only for the progress bar, the value itself has no upper limit
const SAFE_SENDING_TILES = [
  { key: "batchSize", label: "Batch Size", hint: "Messages picked in one cycle.", max: 50, by: 1 },
  { key: "minDelayMs", label: "Min Delay MS", hint: "Minimum wait before each message.", max: 5000, by: 100 },
  { key: "maxDelayMs", label: "Max Delay MS", hint: "Maximum random wait.", max: 10000, by: 100 },
  { key: "dailyLimit", label: "Daily Limit", hint: "Max messages per day.", max: 1000, by: 1 },
];

const historyStatusStyle = {
  running: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  scheduled: "bg-amber-100 text-amber-600",
  draft: "bg-slate-200 text-slate-600",
  failed: "bg-red-100 text-red-600",
};

const HISTORY_COLS = ["ID", "Name", "Template", "Status", "Total", "Sent", "Delivered", "Read", "Failed"];
const HISTORY_GRID = "grid grid-cols-[0.5fr_1.6fr_1.2fr_1fr_1fr_1fr_1fr_1fr_1fr] items-center gap-2 px-4";
const RECIPIENT_FIELDS = [
  { key: "phone", label: "Phone No.", placeholder: "eg. 9876567890" },
  { key: "name", label: "Name", placeholder: "eg. Aarav Mehta" },
  { key: "bodyParams", label: "Body Params", placeholder: "eg. Aarav,INV-2201" },
];
const iconBtn = "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50";

const nowForInput = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

function Step({ number, title, isLast, children }) {
  return (
    <div className="relative">
      <div className="flex items-center gap-3">
        <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A6BFB] text-[12px] font-semibold text-white">{number}</span>
        <h2 className="text-[20px] font-semibold leading-none text-slate-900">{title}</h2>
      </div>
      {!isLast && <span className="absolute bottom-1 left-[11px] top-[30px] w-px bg-slate-200" />}
      <div className={`mt-3 pl-7 ${isLast ? "" : "pb-7"}`}>{children}</div>
    </div>
  );
}

export default function CampaignPanel({
  safeSending, onSafeSendingChange, campaignName, onCampaignNameChange, selectedTemplate,
  fileName, onImportFile, recipient, onRecipientChange, onAddRecipient, onClearRecipient,
  recipients = [], onDeleteRecipient, scheduleLater, onToggleSchedule, scheduledAt = "",
  onScheduledAtChange, onRefresh, onCreateCampaign, creating = false, campaigns = [], loadingHistory = false,
}) {
  const fileRef = useRef(null);
  const step = (key, delta) => onSafeSendingChange(key, Math.max(1, Number(safeSending[key]) + delta));

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) onImportFile?.(file);
    e.target.value = "";
  };

  return (
    <div>
      <Step number={1} title="Create Campaign">
        <p className="text-[14px] text-slate-600">Safe Sending</p>
        <div className="mt-2 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {SAFE_SENDING_TILES.map(({ key, label, hint, max, by }) => (
            <div key={key} className="rounded-xl bg-slate-100 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] text-slate-600">{label}</span>
                <div className="flex flex-col">
                  <button type="button" onClick={() => step(key, by)} aria-label={`Increase ${label}`} className="text-slate-500 hover:text-slate-900"><ChevronUp size={12} /></button>
                  <button type="button" onClick={() => step(key, -by)} aria-label={`Decrease ${label}`} className="text-slate-500 hover:text-slate-900"><ChevronDown size={12} /></button>
                </div>
              </div>
              <input
                inputMode="numeric"
                aria-label={label}
                value={safeSending[key]}
                onChange={(e) => onSafeSendingChange(key, e.target.value.replace(/\D/g, ""))}
                className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-lg font-semibold leading-tight text-slate-900 shadow-sm hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="mt-2 h-1 w-full rounded-full bg-slate-200">
                <div className="h-1 rounded-full bg-[#0A6BFB]" style={{ width: `${Math.min(100, (safeSending[key] / max) * 100)}%` }} />
              </div>
              <p className="mt-2 text-[10px] leading-snug text-slate-400">{hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="campaign-name" className={labelClass}>Campaign Name</label>
                <input id="campaign-name" value={campaignName} onChange={(e) => onCampaignNameChange(e.target.value)} placeholder="Festive Offer Campaign" className={inputClass} />
              </div>
              <div>
                <label htmlFor="selected-template" className={labelClass}>Selected Template</label>
                <input id="selected-template" value={selectedTemplate?.name ?? ""} readOnly placeholder="Choose from Template Master" className={`${inputClass} bg-white font-medium`} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-100 p-3.5">
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-slate-900">Import Recipients CSV / Excel</p>
                <p className="mt-1 text-[10px] leading-snug text-slate-500">{fileName || "Columns: phone, name, bodyParams"}</p>
              </div>
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleFile} />
              <button type="button" onClick={() => fileRef.current?.click()} className="h-9 w-[86px] shrink-0 rounded-lg bg-[#0B0B0F] text-xs font-medium text-white hover:bg-slate-800">Browse</button>
            </div>
          </div>

          {selectedTemplate ? (
            <div className="rounded-xl bg-green-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-semibold text-slate-900">{selectedTemplate.name}</h3>
                <span className="shrink-0 rounded border border-green-500 bg-white px-1.5 py-0.5 text-[10px] font-medium capitalize text-green-600">{selectedTemplate.status}</span>
              </div>
              {selectedTemplate.headerImage && (
                <img
                  src={selectedTemplate.headerImage}
                  alt={selectedTemplate.name}
                  className="mt-3 max-h-48 w-full rounded-lg object-cover"
                />
              )}
              <p className="mt-3 text-[13px] leading-relaxed text-slate-600">{selectedTemplate.preview}</p>
            </div>
          ) : (
            <div className="flex min-h-[120px] items-center justify-center rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-400">Select a template to preview</div>
          )}
        </div>
      </Step>

      <Step number={2} title="Recipients">
        <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-[1fr_1fr_1fr_auto_auto]">
          {RECIPIENT_FIELDS.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label htmlFor={`rcp-${key}`} className={labelClass}>{label}</label>
              <input id={`rcp-${key}`} value={recipient[key]} onChange={(e) => onRecipientChange({ ...recipient, [key]: e.target.value })} placeholder={placeholder} className={inputClass} />
            </div>
          ))}
          <button type="button" onClick={onAddRecipient} aria-label="Add recipient" className={`${iconBtn} text-[#0A6BFB] hover:bg-slate-100`}><Check size={16} /></button>
          <button type="button" onClick={onClearRecipient} aria-label="Remove" className={`${iconBtn} text-rose-500 hover:bg-rose-50`}><Trash2 size={16} /></button>
        </div>

        {recipients.length > 0 && (
          <div className="mt-3">
            <p className={labelClass}>Total Recipients: {recipients.length}{recipients.length > 100 && " (showing first 100)"}</p>
            <div className="max-h-60 overflow-y-auto rounded-xl bg-slate-100">
              {recipients.slice(0, 100).map((r, i) => (
                <div key={r.phone} className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2 border-b border-slate-200 px-4 py-2 text-[12px] text-slate-800">
                  <span className="truncate">{r.phone}</span>
                  <span className="truncate">{r.name || "—"}</span>
                  <span className="truncate">{r.bodyParams || "—"}</span>
                  <button type="button" onClick={() => onDeleteRecipient(i)} aria-label={`Delete ${r.phone}`} className="text-rose-500"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {scheduleLater && (
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
            <h3 className="text-[14px] font-semibold text-slate-900">Schedule Campaign</h3>
            <label htmlFor="schedule-at" className={`${labelClass} mt-3`}>Send on</label>
            <input id="schedule-at" type="datetime-local" value={scheduledAt} min={nowForInput()} onChange={(e) => onScheduledAtChange(e.target.value)} className={inputClass} />
            <p className="mt-1.5 text-[11px] leading-snug text-slate-500">The campaign will start sending at this date and time.</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => onToggleSchedule(!scheduleLater)} aria-pressed={scheduleLater} className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-medium text-[#0A6BFB] shadow-sm hover:bg-blue-50 ${scheduleLater ? "border-[#0A6BFB] bg-blue-50" : "border-blue-200 bg-white"}`}>
            <Clock size={14} />
            Schedule for later
          </button>
          <div className="flex gap-3">
            <button type="button" onClick={onRefresh} className="h-10 rounded-lg bg-slate-100 px-5 text-[13px] font-medium text-slate-700 hover:bg-slate-200">Refresh</button>
            <button type="button" onClick={onCreateCampaign} disabled={creating} className="h-10 rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-60">
              {creating ? (scheduleLater ? "Scheduling..." : "Creating...") : scheduleLater ? "Schedule Campaign" : "Create Campaign"}
            </button>
          </div>
        </div>
      </Step>

      <Step number={3} title="Campaign History" isLast>
        <div className="overflow-hidden rounded-xl bg-slate-100">
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className={`${HISTORY_GRID} h-10 text-[11px] text-slate-500`}>
                {HISTORY_COLS.map((c) => <span key={c} className={c === "Name" || c === "ID" ? "text-left" : "text-center"}>{c}</span>)}
              </div>
              {loadingHistory ? (
                <p className="py-6 text-center text-xs text-slate-400">Loading...</p>
              ) : campaigns.length === 0 ? (
                <p className="pb-5 pt-2 text-center text-[13px] text-slate-700">No campaigns yet.</p>
              ) : (
                campaigns.map((c, i) => (
                  <div key={c.id ?? i} className={`${HISTORY_GRID} h-11 border-t border-slate-200 text-[12px] text-slate-800`}>
                    <span className="text-left text-slate-500">{c.id}</span>
                    <span className="truncate text-left font-medium">{c.name}</span>
                    <span className="truncate text-center">{c.template}</span>
                    <span className="text-center">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${historyStatusStyle[c.status] ?? historyStatusStyle.scheduled}`}>{c.status}</span>
                    </span>
                    <span className="text-center">{c.total}</span>
                    <span className="text-center">{c.sent}</span>
                    <span className="text-center">{c.delivered}</span>
                    <span className="text-center">{c.read}</span>
                    <span className="text-center text-red-600">{c.failed}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </Step>
    </div>
  );
}