import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { RINGTONES, emptyAccountValues } from "../utils/softphone";

const labelClass = "mb-1 block text-[11px] font-medium text-slate-700";
const hintClass = "mt-1 text-[10px] leading-[150%] text-slate-500";
const fieldClass =
  "h-9 w-full rounded-lg border border-[#D4D7E3] bg-white px-3 text-[12px] text-slate-800 " +
  "placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 " +
  "disabled:bg-slate-50 disabled:text-slate-500";
const groupClass = "mt-3 rounded-lg border border-[#D4D7E3] p-3";
const legendClass = "px-1 text-[11px] font-semibold text-slate-800";
const smallBtn = "h-8 shrink-0 whitespace-nowrap rounded-lg bg-[#0A6BFB] px-3 text-[11px] font-medium text-white hover:bg-blue-700";

/**
 * Side panel (same idea as UserPanel) used for Add account and Edit account.
 *  mode     : "create" | "edit"
 *  account  : the selected account (not needed for create)
 *  agents   : [{ id, username }] agents that can get an account
 *  onSave(values) : if it throws, the message is shown in the panel
 *  onClose  : X / Cancel
 * Render it with key={`${mode}-${account?.id}`} so the fields reset when another account is chosen.
 */
export default function SoftphonePanel({ mode = "create", account, agents = [], onSave, onClose }) {
  const isCreate = mode === "create";
  const fileRef = useRef(null);

  const [values, setValues] = useState({ ...emptyAccountValues, ...(account ?? {}) });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined, form: undefined }));
  };

  // TODO (API step): upload the file and put the returned URL in ringtoneUrl
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) toast(`Upload "${file.name}": coming with the API step.`);
  };

  // TODO (API step): play the selected tone at the selected volume
  const handleTestTone = () => toast("Test tone: coming with the API step.");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errs = {};
    if (isCreate && !values.agentId) errs.agentId = "Choose an agent";
    if (!String(values.extension).trim()) errs.extension = "Extension is required";
    if (!values.sipDomain.trim()) errs.sipDomain = "SIP domain is required";
    if (!values.websocket.trim()) errs.websocket = "WebSocket URL is required";
    else if (!/^wss?:\/\//i.test(values.websocket.trim())) errs.websocket = "Use a ws:// or wss:// URL";
    if (isCreate && !values.sipPassword) errs.sipPassword = "SIP password is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await onSave?.({
        ...values,
        extension: String(values.extension).trim(),
        sipDomain: values.sipDomain.trim(),
        websocket: values.websocket.trim(),
      });
    } catch (err) {
      setErrors({ form: err?.message || "Could not save. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const err = (name) => (errors[name] ? "border-red-400" : "");
  const errText = (name) => errors[name] && <p className="mt-1 text-[11px] text-red-500">{errors[name]}</p>;

  return (
    <aside className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-xl border border-slate-200 bg-white shadow-[0_-4px_16px_rgba(15,23,42,0.12)] lg:max-h-[calc(100dvh-150px)] lg:rounded-xl lg:shadow-[0_1px_6px_rgba(15,23,42,0.06)]">
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-start justify-between gap-3 px-4 pt-4">
          <h2 className="text-[14px] font-semibold leading-[150%] text-[#1F2937]">
            {isCreate ? "Add a softphone account" : `Edit ${account?.extension ?? ""}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={14} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="mt-3">
          <label htmlFor="sp-agent" className={labelClass}>Agent</label>
          <select
            id="sp-agent"
            name="agentId"
            value={values.agentId}
            onChange={handleChange}
            disabled={!isCreate}
            className={`${fieldClass} ${err("agentId")}`}
          >
            {isCreate && <option value="">Choose an agent...</option>}
            {agents.map((a) => (
              <option key={a.id} value={a.id}>{a.username}</option>
            ))}
          </select>
          {errText("agentId")}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sp-ext" className={labelClass}>Extension / SIP user</label>
            <input id="sp-ext" name="extension" value={values.extension} onChange={handleChange} placeholder="6001" autoComplete="off" className={`${fieldClass} ${err("extension")}`} />
            {errText("extension")}
          </div>
          <div>
            <label htmlFor="sp-domain" className={labelClass}>SIP domain</label>
            <input id="sp-domain" name="sipDomain" value={values.sipDomain} onChange={handleChange} placeholder="pbx.example.com" autoComplete="off" className={`${fieldClass} ${err("sipDomain")}`} />
            {errText("sipDomain")}
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor="sp-ws" className={labelClass}>
            WebSocket URL <span className="font-normal text-slate-500">(not the SIP port)</span>
          </label>
          <input id="sp-ws" name="websocket" value={values.websocket} onChange={handleChange} placeholder="wss://pbx.example.com:8089/ws" autoComplete="off" className={`${fieldClass} ${err("websocket")}`} />
          {errText("websocket")}
          <p className={hintClass}>
            A browser cannot speak SIP over UDP or TCP. This must be your SIP server&apos;s WebSocket transport — for
            Asterisk, a <code className="rounded bg-slate-100 px-1 ">wss</code> transport in{" "}
            <code className="rounded bg-slate-100 px-1 ">pjsip.conf</code> plus{" "}
            <code className="rounded bg-slate-100 px-1 ">http.conf</code> with TLS enabled.
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sp-auth" className={labelClass}>
              Auth username <span className="font-normal text-slate-500">(if different)</span>
            </label>
            <input id="sp-auth" name="authUsername" value={values.authUsername} onChange={handleChange} autoComplete="off" className={fieldClass} />
          </div>
          <div>
            <label htmlFor="sp-pass" className={labelClass}>
              SIP password {!isCreate && <span className="font-normal text-slate-500">(leave blank to keep)</span>}
            </label>
            <input id="sp-pass" name="sipPassword" type="password" value={values.sipPassword} onChange={handleChange} autoComplete="new-password" className={`${fieldClass} ${err("sipPassword")}`} />
            {errText("sipPassword")}
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor="sp-display" className={labelClass}>Display name</label>
          <input id="sp-display" name="displayName" value={values.displayName} onChange={handleChange} autoComplete="off" className={fieldClass} />
        </div>

        {/* Incoming call ringtone */}
        <fieldset className={groupClass}>
          <legend className={legendClass}>Incoming call ringtone</legend>

          <div className="grid grid-cols-[1fr_120px] items-end gap-3">
            <div>
              <label htmlFor="sp-tone" className={labelClass}>Tone</label>
              <select id="sp-tone" name="ringtone" value={values.ringtone} onChange={handleChange} className={fieldClass}>
                {RINGTONES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
                {/* a tone the list does not know (set by the backend) stays selectable */}
                {values.ringtone && !RINGTONES.some((r) => r.value === values.ringtone) && (
                  <option value={values.ringtone}>{values.ringtone}</option>
                )}
              </select>
            </div>
            <div>
              <label htmlFor="sp-volume" className={labelClass}>Volume {values.volume}%</label>
              <input
                id="sp-volume"
                name="volume"
                type="range"
                min="0"
                max="100"
                value={values.volume}
                onChange={(e) => setValues((v) => ({ ...v, volume: Number(e.target.value) }))}
                className="h-9 w-full accent-[#0A6BFB]"
              />
            </div>
          </div>

          {values.ringtone === "custom" && (
            <div className="mt-3">
              <input ref={fileRef} type="file" accept=".mp3,.wav,.ogg,.m4a,.flac,.webm,audio/*" className="hidden" onChange={handleFile} />
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => fileRef.current?.click()} className={smallBtn}>
                  Upload a sound file
                </button>
                <p className="text-[10px] leading-[150%] text-slate-500">MP3, WAV, OGG, M4A, FLAC or WebM, under 2 MB. A few seconds is plenty — it loops.</p>
              </div>
              <label htmlFor="sp-tone-url" className={`${labelClass} mt-3`}>
                Sound file URL <span className="font-normal text-slate-500">(filled in by the upload, or paste your own)</span>
              </label>
              <input id="sp-tone-url" name="ringtoneUrl" value={values.ringtoneUrl} onChange={handleChange} className={fieldClass} />
            </div>
          )}

          <div className="mt-3 flex items-center gap-3">
            <button type="button" onClick={handleTestTone} className={smallBtn}>Test tone</button>
            <p className="text-[10px] leading-[150%] text-slate-500">Agents can mute their own ringer without changing this.</p>
          </div>
        </fieldset>

        {/* Media traversal */}
        <fieldset className={groupClass}>
          <legend className={legendClass}>Media traversal</legend>
          <p className="text-[10px] leading-[150%] text-slate-500">
            STUN alone is enough on most networks. Without a TURN server, agents behind a restrictive NAT will connect the call and hear nothing.
          </p>

          <div className="mt-2">
            <label htmlFor="sp-stun" className={labelClass}>STUN servers</label>
            <input id="sp-stun" name="stun" value={values.stun} onChange={handleChange} className={fieldClass} />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sp-turn" className={labelClass}>TURN server</label>
              <input id="sp-turn" name="turnServer" value={values.turnServer} onChange={handleChange} placeholder="turn:turn.example.com:3478" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="sp-turn-user" className={labelClass}>TURN user</label>
              <input id="sp-turn-user" name="turnUser" value={values.turnUser} onChange={handleChange} autoComplete="off" className={fieldClass} />
            </div>
          </div>

          <div className="mt-3">
            <label htmlFor="sp-turn-pass" className={labelClass}>
              TURN password {!isCreate && <span className="font-normal text-slate-500">(leave blank to keep)</span>}
            </label>
            <input id="sp-turn-pass" name="turnPassword" type="password" value={values.turnPassword} onChange={handleChange} autoComplete="new-password" className={fieldClass} />
          </div>
        </fieldset>

        <label htmlFor="sp-auto" className="mt-3 flex cursor-pointer items-start gap-2 text-[12px] text-slate-700">
          <input id="sp-auto" name="autoRegister" type="checkbox" checked={values.autoRegister} onChange={handleChange} className="mt-0.5 h-3.5 w-3.5 accent-[#0A6BFB]" />
          <span>
            Register automatically when the inbox opens{" "}
            <span className="text-[10px] text-slate-500">— off by default, or the browser silently takes calls from the agent&apos;s desk phone</span>
          </span>
        </label>

        <label htmlFor="sp-enabled" className="mt-3 flex cursor-pointer items-center gap-2 text-[12px] text-slate-700">
          <input id="sp-enabled" name="enabled" type="checkbox" checked={values.enabled} onChange={handleChange} className="h-3.5 w-3.5 accent-[#0A6BFB]" />
          Enabled
        </label>

        {errors.form && <p role="alert" className="mt-3 text-xs text-red-500">{errors.form}</p>}

        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-800 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-8 rounded-lg bg-[#0A6BFB] px-4 text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </aside>
  );
}