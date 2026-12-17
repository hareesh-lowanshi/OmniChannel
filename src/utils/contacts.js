// "2026-10-08T11:35:45.000Z" -> "Oct 08, 2026"
export function formatActivityDate(iso) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
}

// "2026-10-08T11:35:45.000Z" -> "Oct 08, 2026, 11:35 AM" (shown in the details panel)
export function formatActivityDateTime(iso) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Backend channel name -> key of the message type icons used in the table
const CHANNEL_KEYS = {
  whatsapp: "whatsapp",
  "live chat": "livechat",
  livechat: "livechat",
  mail: "mail",
  email: "mail",
  call: "call",
};

// API visitor -> UI shape. If the backend field names change, edit only this function.
export const mapContact = (item) => ({
  id: item.id,
  name: item.name ?? "",
  phone: item.phone ?? "",
  email: item.email ?? "",
  messageType: CHANNEL_KEYS[String(item.channel ?? "").toLowerCase()] ?? "",
  lastActivity: formatActivityDate(item.last_activity),
  lastMessage: item.last_message ?? "",
  // shown in the details panel
  detail: {
    lastMessage: item.last_message,
    lastActivity: item.last_activity ? formatActivityDateTime(item.last_activity) : null,
    messageType: item.sender_type,
    conversationId: item.conversation_id,
  },
});

export const mapContacts = (data) => (Array.isArray(data) ? data.map(mapContact) : []);

// Add Contact form -> body of POST /agent/create-conversation (empty fields stay "")
export const toCreatePayload = ({ name, phone, email }) => ({
  name: name.trim(),
  phone: phone.trim(),
  email: email.trim(),
});

// Details form -> body of POST /agent/visitor/update (empty name and email are sent as null)
export const toUpdatePayload = (id, { name, phone, email }) => ({
  visitor_id: id,
  name: name.trim() || null,
  phone: phone.trim(),
  email: email.trim() || null,
});