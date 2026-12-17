import { useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Clock, Trash2 } from "lucide-react";

const labelClass = "mb-1.5 block text-xs text-slate-500";
const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20";

const SAFE_SENDING_TILES = [
  { key: "batchSize", label: "Batch Size", hint: "Messages picked in one cycle. Start with 5-10.", max: 50 },
  { key: "minDelayMs", label: "Min Delay MS", hint: "Minimum wait before each message.", max: 60 },
  { key: "maxDelayMs", label: "Max Delay MS", hint: "Maximum random wait. Keep higher than min.", max: 120 },
  { key: "dailyLimit", label: "Daily Limit", hint: "Max messages per day.", max: 100 },
];

// numbered circle + title (sirf isi file ke andar use hota hai)
function SectionHeader({ number, title }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A6BFB] text-[12px] font-semibold text-white">
        {number}
      </span>
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
    </div>
  );
}

/**
 * "Create Campaign" (section 1) + "Recipients" (section 2) ek hi card mein.
 *
 *  safeSending / onSafeSendingChange(key, value)
 *  campaignName / onCampaignNameChange(text)
 *  selectedTemplate : { name, preview, status } | null
 *  onImportFile(file)
 *  recipient / onRecipientChange(next)
 *  onAddRecipient() / onRemoveRecipient()
 *  scheduleLater / onToggleSchedule(bool)
 *  onRefresh() / onCreateCampaign()
 *  creating : true => Create Campaign disabled
 */
export default function CampaignWorkspace({
  safeSending,
  onSafeSendingChange,
  campaignName,
  onCampaignNameChange,
  selectedTemplate,
  onImportFile,
  recipient,
  onRecipientChange,
  onAddRecipient,
  onRemoveRecipient,
  scheduleLater,
  onToggleSchedule,
  onRefresh,
  onCreateCampaign,
  creating = false,
}) {
  const fileRef = useRef(null);
  const [fileName, setFileName] = useState(null);

  const step = (key, delta) => onSafeSendingChange?.(key, Math.max(0, (safeSending[key] ?? 0) + delta));
  const setRecipient = (patch) => onRecipientChange?.({ ...recipient, ...patch });

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    onImportFile?.(file);
  };

  return (
    <div>
      {/* ---------------- Section 1: Create Campaign ---------------- */}
      <SectionHeader number={1} title="Create Campaign" />

      <div className="mt-4">
        <p className="text-[13px] font-medium text-slate-500">Safe Sending</p>
        <div className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SAFE_SENDING_TILES.map(({ key, label, hint, max }) => {
            const value = safeSending[key] ?? 0;
            const pct = Math.min(100, (value / max) * 100);
            return (
              <div key={key} className="rounded-xl bg-slate-100 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-slate-500">{label}</span>
                  <div className="flex flex-col">
                    <button type="button" onClick={() => step(key, 1)} aria-label={`Increase ${label}`} className="text-slate-400 hover:text-slate-700">
                      <ChevronUp size={11} />
                    </button>
                    <button type="button" onClick={() => step(key, -1)} aria-label={`Decrease ${label}`} className="text-slate-400 hover:text-slate-700">
                      <ChevronDown size={11} />
                    </button>
                  </div>
                </div>
                <p className="mt-0.5 text-xl font-bold text-slate-900">{value}</p>
                <div className="mt-2 h-1 w-full rounded-full bg-slate-300">
                  <div className="h-1 rounded-full bg-[#0A6BFB]" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1.5 text-[10px] leading-snug text-slate-400">{hint}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="campaign-name" className={labelClass}>Campaign Name</label>
              <input
                id="campaign-name"
                value={campaignName}
                onChange={(e) => onCampaignNameChange?.(e.target.value)}
                placeholder="Festive Offer Campaign"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="selected-template" className={labelClass}>Selected Template</label>
              <input
                id="selected-template"
                value={selectedTemplate?.name ?? ""}
                readOnly
                placeholder="Choose from Template Master"
                className={`${inputClass} bg-white text-slate-500`}
              />
            </div>
          </div>

          {/* Import Recipients CSV / Excel */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-100 p-3">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-slate-900">Import Recipients CSV / Excel</p>
              <p className="mt-0.5 truncate text-[10px] text-slate-500">
                {fileName ?? "Columns: phone, name, param1, param2, param3.."}
              </p>
            </div>
            <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleFile} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="h-9 shrink-0 rounded-lg bg-[#0B0B0F] px-4 text-xs font-medium text-white hover:bg-slate-800"
            >
              Browse
            </button>
          </div>
        </div>

        {/* template preview */}
        {selectedTemplate ? (
          <div className="rounded-xl bg-green-50 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-semibold text-slate-900">{selectedTemplate.name}</h3>
              <span className="shrink-0 rounded-full border border-green-500 bg-white px-2 py-0.5 text-[10px] font-medium capitalize text-green-600">
                {selectedTemplate.status}
              </span>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-slate-700">{selectedTemplate.preview}</p>
          </div>
        ) : (
          <div className="flex min-h-[120px] items-center justify-center rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-400">
            Select a template to preview
          </div>
        )}
      </div>

      {/* ---------------- Section 2: Recipients ---------------- */}
      <div className="mt-6">
        <SectionHeader number={2} title="Recipients" />

        <div className="mt-4 grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto_auto]">
          <div>
            <label htmlFor="rcp-phone" className={labelClass}>Phone No.</label>
            <input
              id="rcp-phone"
              value={recipient.phone}
              onChange={(e) => setRecipient({ phone: e.target.value })}
              placeholder="eg. 9876567890"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="rcp-name" className={labelClass}>Name</label>
            <input
              id="rcp-name"
              value={recipient.name}
              onChange={(e) => setRecipient({ name: e.target.value })}
              placeholder="eg. Aarav Mehta"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="rcp-params" className={labelClass}>Body Params</label>
            <input
              id="rcp-params"
              value={recipient.bodyParams}
              onChange={(e) => setRecipient({ bodyParams: e.target.value })}
              placeholder="eg. Aarav,INV-2201"
              className={inputClass}
            />
          </div>

          <button
            type="button"
            onClick={onAddRecipient}
            aria-label="Add recipient"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-[#0A6BFB] hover:bg-blue-100"
          >
            <Check size={16} />
          </button>
          <button
            type="button"
            onClick={onRemoveRecipient}
            aria-label="Remove"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleSchedule?.(!scheduleLater)}
            className="flex items-center gap-1.5 rounded-full border border-blue-200 px-3.5 py-2 text-[13px] font-medium text-[#0A6BFB] hover:bg-blue-50"
          >
            <Clock size={14} />
            Schedule for later
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onRefresh}
              className="h-10 rounded-lg bg-slate-100 px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-200"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={onCreateCampaign}
              disabled={creating}
              className="h-10 rounded-lg bg-[#0A6BFB] px-5 text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create Campaign"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}