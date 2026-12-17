const pad = (n) => String(n).padStart(2, "0");

// "Tikam Mali" => "TM"
export function getInitials(name = "") {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join("")
    .toUpperCase();
}

// ISO string => { day: "24/11/2026", time: "20:33:56" } (local time), same look as the agent chat list
export function formatCardDate(value) {
  const d = new Date(value);
  if (!value || Number.isNaN(d.getTime())) return { day: "", time: "" };
  return {
    day: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
  };
}

// "WHATSAPP" => "WhatsApp"; any other channel (for example "web_chat") is shown as it is
export const channelLabel = (channel = "") =>
  String(channel).toUpperCase() === "WHATSAPP" ? "WhatsApp" : channel;

// GET /manager/conversations?filter=... rows => card objects.
// status is the tab that was requested ("OPEN" | "QUEUED" | "CLOSED").
// If the backend field names change, edit only this function.
export const mapManagerConversations = (list, status) =>
  Array.isArray(list)
    ? list.map((c) => ({
        id: c.conversation_id,
        status,
        assignedTo: c.assigned_username || null, // null => "Unassigned"
        channel: c.channel ?? "",
        name: c.visitor_name || c.visitor_phone || "Unknown",
        phone: c.visitor_phone ?? "",
        preview: c.last_message ?? "",
        updatedAt: c.last_message_at ?? c.updated_at ?? c.created_at,
      }))
    : [];

// GET /manager/agents rows => [{ id, name, status }] of the active agents (the "Assign to..." dropdown).
// id is the user id (the assign API takes it as agentId); status is the agent state (AWAY / OFFLINE / ...).
export const mapManagerAgents = (list) =>
  Array.isArray(list)
    ? list
        .filter((a) => a.username && (a.is_active === undefined || Number(a.is_active) === 1))
        .map((a) => ({ id: a.user_id ?? a.id, name: a.username, status: a.state ?? "" }))
    : [];