// Helpers for the Softphone Accounts page (manager).

// `value` is what the backend stores. "classic" is confirmed (the default Classic phone (UK)); the other values are
// assumed: TODO confirm them with the backend (Network tab => select a tone => Save => Payload) and change them here only.
export const RINGTONES = [
  { value: "classic", label: "Classic phone (UK)" },
  { value: "classic-us", label: "Classic phone (US)" },
  { value: "soft-chime", label: "Soft chime" },
  { value: "single-beep", label: "Single beep" },
  { value: "silent", label: "Silent (banner only)" },
  { value: "custom", label: "Custom sound file..." },
];

export const DEFAULT_STUN = "stun:stun.l.google.com:19302";

export const emptyAccountValues = {
  agentId: "",
  extension: "",
  sipDomain: "",
  websocket: "",
  authUsername: "",
  sipPassword: "",
  displayName: "",
  ringtone: "classic",
  ringtoneUrl: "",
  volume: 50,
  stun: DEFAULT_STUN,
  turnServer: "",
  turnUser: "",
  turnPassword: "",
  autoRegister: false,
  enabled: true,
};

// e.g. "12/9/2026, 12:08:37 PM" (browser's local time)
export const formatWhen = (iso) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleString("en-US") : "—";
};

/**
 * GET /manager/sip/accounts row -> account used by the UI (change field names here only).
 * Row: { id, user_id, user_name, extension, sip_domain, auth_username, display_name, ws_url, stun_urls,
 *        turn_url, turn_username, auto_register: 1|0, ringtone, ringtone_volume, ringtone_url, is_active: 1|0, created_at }
 * The SIP password and the TURN password are never sent by the backend.
 */
export const toSipAccount = (r) => ({
  id: r.id,
  agentId: r.user_id,
  agent: r.user_name || `user ${r.user_id}`,
  extension: String(r.extension ?? ""),
  sipDomain: r.sip_domain || "",
  websocket: r.ws_url || "",
  authUsername: r.auth_username || "",
  displayName: r.display_name || "",
  stun: r.stun_urls || "",
  turnServer: r.turn_url || "",
  turnUser: r.turn_username || "",
  autoRegister: Boolean(Number(r.auto_register)),
  ringtone: r.ringtone || "classic",
  ringtoneUrl: r.ringtone_url || "",
  volume: Number(r.ringtone_volume ?? 50),
  enabled: Boolean(Number(r.is_active)),
});

/**
 * GET /manager/sip/log row -> row of "Recent registrations".
 * Row: { id, user_id, account_id, event: "FAILED" | ..., sip_code, detail, created_at (UTC ISO) }
 * agentsById: Map(user id -> username); the log has no names, only user ids.
 */
export const toSipLog = (r, agentsById = new Map()) => ({
  id: r.id,
  event: r.event || "",
  status: String(r.event || "").toUpperCase() === "FAILED" ? "failed" : "ok",
  at: r.created_at,
  agent: agentsById.get(r.user_id) || `user ${r.user_id}`,
  message: [r.sip_code, r.detail].filter(Boolean).join(" · "),
});

/**
 * Side panel values -> body of POST /manager/sip/accounts and PUT /manager/sip/accounts/:id.
 * values: the form values (see emptyAccountValues). The passwords are sent only when they are filled
 * (Edit: blank = keep the current one).
 * TODO: confirm the field names with the backend (Network tab => accounts => Payload); they follow the GET row.
 */
export const toSipPayload = (v) => {
  const extension = String(v.extension).trim();
  return {
    user_id: Number(v.agentId),
    extension,
    sip_domain: v.sipDomain.trim(),
    ws_url: v.websocket.trim(),
    auth_username: v.authUsername.trim() || extension,
    display_name: v.displayName.trim() || extension,
    stun_urls: v.stun.trim() || null,
    turn_url: v.turnServer.trim() || null,
    turn_username: v.turnUser.trim() || null,
    auto_register: v.autoRegister ? 1 : 0,
    ringtone: v.ringtone,
    ringtone_volume: Number(v.volume),
    ringtone_url: v.ringtone === "custom" ? v.ringtoneUrl.trim() || null : null,
    is_active: v.enabled ? 1 : 0,
    ...(v.sipPassword ? { sip_password: v.sipPassword } : {}),
    ...(v.turnPassword ? { turn_password: v.turnPassword } : {}),
  };
};