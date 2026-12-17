const DEFAULT_QUEUE = "Default Queue"; // the inbox API does not send a queue name

// Senders that are shown on the left side (customer); everything else is shown as "out"
const INCOMING_SENDERS = new Set(["WHATSAPP", "CUSTOMER", "VISITOR"]);

// Chat list tab => status value of the inbox API
export const TAB_STATUS = { Open: "OPEN", Closed: "CLOSED", "Follow Up": "FOLLOWUP" };

// Initial values of the chat list search / date filters (disposition holds the disposition code).
// touched: false until the user changes a filter; while false the plain inbox API is used for the tabs.
// dateTouched: false until the user picks something in the Date dropdown; while false the date filter
// (Today) is NOT sent to the API.
export const DEFAULT_CHAT_FILTERS = {
  searchField: "Name",
  query: "",
  dateFilter: "Today",
  fromDate: "",
  toDate: "",
  disposition: "",
  touched: false,
  dateTouched: false,
};

// Attachment panel row id => media kind (the same ids with a "server-" prefix are the server media rows)
export const ATTACH_KINDS = { photo: "image", video: "video", audio: "audio", document: "document" };

// "accept" of the hidden file input per media kind
export const FILE_ACCEPT = {
  image: "image/*",
  video: "video/*",
  audio: "audio/*",
  document: "",
};

const pad = (n) => String(n).padStart(2, "0");

const toDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

// ISO string => "7/7/2026 01:23:33" (local time), the format ChatList expects
function formatChatDate(value) {
  const d = toDate(value);
  if (!d) return "";
  const date = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  return `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// ISO string => "17:47" (local time)
function formatTime(value) {
  const d = toDate(value);
  return d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "";
}

// "Tikam Mali" => "TM"
function getInitials(name = "") {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join("")
    .toUpperCase();
}

// Media kind of a file from its mime type: "image" | "video" | "audio" | "document"
export function mediaKindOf(mime = "") {
  const m = String(mime).toLowerCase();
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("audio/")) return "audio";
  return "document";
}

// Tags shown on a chat card: channel, conversation id, agent and disposition
function buildTags(c) {
  const tags = [];

  if (c.channel) {
    const isWhatsApp = String(c.channel).toLowerCase() === "whatsapp";
    tags.push({ label: isWhatsApp ? "WA" : c.channel, variant: isWhatsApp ? "wa" : "outline" });
  }
  tags.push({ label: `#${c.conversation_id}`, variant: "id" });
  if (c.agent_name) tags.push({ label: `@${c.agent_name}`, variant: "outline" });

  const dispoName = c.disposition_name || c.dispo_status;
  if (dispoName) {
    const isDrop = String(c.disposition_code || c.dispo_status || "").toUpperCase().includes("DROP");
    tags.push({ label: dispoName, variant: isDrop ? "danger" : "success" });
  }
  return tags;
}

// Inbox / dashboard / by-visitor row => chat object used by ChatList, ChatWindow and HistoryPanel
function mapChat(c) {
  const name = c.name || c.visitor_name || c.phone || "Unknown";
  const initials = getInitials(name);

  return {
    id: c.conversation_id,
    visitorId: c.visitor_id,
    status: c.status,
    name,
    initials,
    date: formatChatDate(c.updated_at ?? c.last_message_at ?? c.created_at),
    preview: c.last_message ?? "",
    unread: Number(c.unread_count) || 0,
    tags: buildTags(c),
    contact: {
      initials,
      name,
      tag: `#${c.conversation_id}`,
      phone: c.phone ?? "",
      channel: c.channel ?? "",
      queue: DEFAULT_QUEUE,
    },
  };
}

export const mapInbox = (list) => (Array.isArray(list) ? list.map(mapChat) : []);

// The History panel shows the same card data as the chat list
export const mapHistory = (list) => (Array.isArray(list) ? list.map(mapChat) : []);

// Chat list filters => query params of the dashboard API.
// Returns null (=> the plain inbox API is used for the tabs) until the user changes a date / disposition filter.
// Name / Number / Message / Tag search is NOT sent to the API: ChatList filters the loaded chats itself.
// The date filter is only used after the user picked it in the Date dropdown (dateTouched),
// so the default "Today" is never sent on its own.
// If the backend expects the disposition id or name instead of the code, change it here.
export function buildDashboardParams({
  dateFilter,
  fromDate,
  toDate: toDateValue,
  disposition,
  touched,
  dateTouched,
} = DEFAULT_CHAT_FILTERS) {
  if (!touched) return null;

  const params = {};

  switch (dateTouched ? dateFilter : "") {
    case "Today":
      params.filterType = "today";
      break;
    case "Week":
      params.filterType = "week";
      break;
    case "Month":
      params.filterType = "month";
      break;
    case "Custom":
      if (fromDate || toDateValue) {
        params.filterType = "custom";
        params.fromDate = fromDate;
        params.toDate = toDateValue;
      }
      break;
    case "Disposition":
      if (disposition) {
        params.filterType = "disposition";
        params.disposition = disposition;
      }
      break;
    default:
      break;
  }

  return Object.keys(params).length > 0 ? params : null;
}

// Messages API rows => bubble objects ({ id, side, text, time, createdAt, status, file? }).
// templatesById: { [templateId]: template } so a template message shows the template text.
// file = { name, url, kind: "image" | "video" | "audio" | "document" | "sticker", size: "PNG" }
export function mapMessages(list, templatesById = {}) {
  if (!Array.isArray(list)) return [];

  return [...list]
    .sort((a, b) => (toDate(a.created_at) ?? 0) - (toDate(b.created_at) ?? 0) || a.id - b.id)
    .map((m) => {
      const sender = String(m.sender_type).toUpperCase();
      const template = m.template_id != null ? templatesById[String(m.template_id)] : null;

      const message = {
        id: m.id,
        // System notices (e.g. auto-dispose) are shown as centered text
        side: sender === "SYSTEM" ? "system" : INCOMING_SENDERS.has(sender) ? "in" : "out",
        text: template
          ? [template.header, template.body, template.footer].filter(Boolean).join("\n\n")
          : m.body ?? "",
        time: formatTime(m.created_at),
        createdAt: m.created_at, // used for the date separators
        status: m.status, // "sent" | "delivered" | "read" | "failed" (decides the ticks)
      };

      if (m.file_name || m.file_path) {
        const name = m.file_name || m.body || "File";
        message.file = {
          name,
          url: m.file_path || "",
          kind: m.media_type || mediaKindOf(m.mime_type),
          size: name.includes(".") ? name.split(".").pop().toUpperCase() : "",
        };
      }
            if (!message.file?.url && template?.mediaUrl) {
        message.file = { name: template.name, url: template.mediaUrl, kind: template.headerType, size: "" };
      }
      return message;
    });
}

// Agents API => [{ id, name }] (the Transfer modal shows the names)
export const mapAgents = (list) =>
  Array.isArray(list)
    ? list.map((a) => ({ id: a.user_id ?? a.id, name: a.username ?? "" })).filter((a) => a.name)
    : [];

// "Not Interested" => "NOT_INTERESTED"
export const toDispositionCode = (label) =>
  !label ? "" : label.trim().toUpperCase().replace(/\s+/g, "_");

// Used until the dispositions API answers (or when it fails)
export const fallbackDispositions = ["AS Drop", "Drop", "Follow Up", "Interested", "Not Interested", "Sale"].map(
  (name) => ({ id: undefined, name, code: toDispositionCode(name) })
);

// If the backend field names change, edit only this function.
export const mapDispositions = (list) =>
  Array.isArray(list)
    ? list
        .map((d) => {
          const name = d.name ?? d.disposition_name ?? d.label ?? "";
          return { id: d.id ?? d.disposition_id, name, code: d.code ?? d.disposition_code ?? toDispositionCode(name) };
        })
        .filter((d) => d.name)
    : [];

// true / false / null (null = the API does not tell). Accepts true, 1, "1", "true" as logged in.
const toBool = (v) => (v === undefined || v === null ? null : v === true || v === 1 || v === "1" || v === "true");

// Queues API => [{ id, name, loggedIn, label }]; label gets "(Logged In)" / "(Logged Out)" when the API tells the login state.
// loggedIn: true | false | null (decides the Logged In / Logged Out text and the Login / Logout button).
// If the backend field names change, edit only this function.
export const mapQueues = (list) =>
  Array.isArray(list)
    ? list
        .map((q) => {
          const name = q.name ?? q.queue_name ?? "";
          const loggedIn = toBool(q.logged_in ?? q.is_logged_in ?? q.loggedIn);
          const suffix = loggedIn === null ? "" : loggedIn ? " (Logged In)" : " (Logged Out)";
          return { id: q.id ?? q.queue_id, name, loggedIn, label: `${name}${suffix}` };
        })
        .filter((q) => q.name)
    : [];

// Pause codes API => [{ id, name, code }]
export const mapPauseCodes = (list) =>
  Array.isArray(list)
    ? list
        .map((p) => ({ id: p.id ?? p.pause_code_id, name: p.name ?? p.pause_name ?? "", code: p.code ?? p.pause_code ?? "" }))
        .filter((p) => p.name)
    : [];

// File storages API => { id, folder } of the default storage (folder "general" when it is allowed)
export function mapStorage(list) {
  const items = Array.isArray(list) ? list : [];
  const storage = items.find((s) => s.is_default) ?? items[0];
  if (!storage) return null;

  const folders = Array.isArray(storage.allowed_folders) ? storage.allowed_folders : [];
  return { id: storage.id, folder: folders.includes("general") ? "general" : folders[0] };
}

// Media list API => [{ id, name, url, mime, kind }] for the Server Photo / Video / Audio / Document picker.
// If the backend field names change, edit only this function.
export const mapServerMedia = (list, kind) =>
  Array.isArray(list)
    ? list
        .map((f) => ({
          id: f.id ?? f.file_path ?? f.url,
          name: f.file_name ?? f.name ?? f.original_name ?? "File",
          url: f.file_path ?? f.url ?? f.path ?? "",
          mime: f.mime_type ?? "",
          kind,
        }))
        .filter((f) => f.url)
    : [];