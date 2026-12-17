// Channel ids of the header ChannelSelect: "whatsapp" | "chat"
export const ALL_CHANNEL_IDS = ["whatsapp", "chat"];

// Channel value of a user / chat / API response ("WEB", "web_chat", "WhatsApp"...) => channel id
export const channelIdFromValue = (value) => {
  const text = String(value ?? "").toLowerCase();
  if (/web|^chat$/.test(text)) return "chat";
  return "whatsapp";
};

// Any shape of the user's assigned channel(s) => array of channel ids, without duplicates.
//  "WEB"                  => ["chat"]
//  "WhatsApp"             => ["whatsapp"]
//  "whatsapp,web"         => ["whatsapp", "chat"]
//  ["whatsapp", "web"]    => ["whatsapp", "chat"]
//  null / "" / "Email"    => []   (values that have no channel id are ignored)
export const toChannelIds = (value) => {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const ids = [];
  list.forEach((item) => {
    const text = String(item ?? "").trim().toLowerCase();
    let id = null;
    if (/web|^chat$/.test(text)) id = "chat";
    else if (text.includes("whatsapp")) id = "whatsapp";
    if (id && !ids.includes(id)) ids.push(id);
  });
  return ids;
};

// Value of the `channel` query param the manager APIs get for each channel id.
// If the backend expects other values (for example "WEB"), change only this map.
export const CHANNEL_PARAM = { whatsapp: "whatsapp", chat: "web" };

// Title of the dashboard header for each channel
export const CHANNEL_TITLE = {
  whatsapp: "WhatsApp Business Chat Dashboard",
  chat: "Web Chat Dashboard",
};

// "source" of a manager queue snapshot => channel id (wa_tables = WhatsApp tables, conversations = web chat)
export const SOURCE_CHANNEL = { wa_tables: "whatsapp", conversations: "chat" };