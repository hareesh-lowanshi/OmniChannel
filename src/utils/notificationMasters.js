// Helpers for the Notification Master feature (GET/POST/PUT/DELETE /manager/notification-masters)

export const CHANNEL_OPTIONS = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
];

export const NOTIFICATION_VARIABLES = [
  "{{conversation_id}}",
  "{{queue_name}}",
  "{{visitor_name}}",
  "{{visitor_phone}}",
  "{{visitor_email}}",
];

export const EMPTY_FORM = {
  name: "",
  channel: "whatsapp",
  subject: "",
  message: "",
  recipients: "", // comma separated text in the form
  isActive: true,
};

export const channelLabel = (key) =>
  CHANNEL_OPTIONS.find((c) => c.value === String(key).toLowerCase())?.label ?? key;

// The backend sends `recipients` (array) and `recipients_json` (string). Accept either.
const toList = (row) => {
  if (Array.isArray(row.recipients)) return row.recipients;
  try {
    const parsed = JSON.parse(row.recipients_json || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// API row -> UI object
export const toNotificationMaster = (row) => ({
  id: row.id,
  name: row.name ?? "",
  channel: String(row.channel_key ?? "whatsapp").toLowerCase(),
  subject: row.subject ?? "",
  message: row.message_template ?? "",
  recipients: toList(row),
  isActive: row.is_active === true || row.is_active === 1,
});

export const mapNotificationMasters = (rows) => (Array.isArray(rows) ? rows.map(toNotificationMaster) : []);

// UI object -> form values (for the Edit modal)
export const toFormValues = (m) => ({
  name: m.name,
  channel: m.channel,
  subject: m.subject,
  message: m.message,
  recipients: m.recipients.join(", "),
  isActive: m.isActive,
});

// Form values -> request body
// TODO: confirm the body field names with the backend (Network tab => notification-masters => Payload).
export const toNotificationPayload = (form) => ({
  name: form.name.trim(),
  channel_key: form.channel,
  subject: form.subject.trim() || null,
  message_template: form.message.trim() || null,
  recipients: form.recipients
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean),
  is_active: form.isActive,
});

// Same body as the existing master but with a different active flag (Enable)
export const toTogglePayload = (m, isActive) =>
  toNotificationPayload({ ...toFormValues(m), isActive });