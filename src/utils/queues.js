// Options of the Strategy and Drop Action dropdowns (as seen in the backend screens).
// Extend these lists when the backend supports more values.
export const STRATEGY_OPTIONS = ["ROUND_ROBIN", "RANDOM", "LONGEST_WAIT_TIME", "LEAST_WAIT_TIME"];

// TODO: confirm the `value` of "Send Notification" and "Route To Flow" with the backend
// (Network tab => queues => Payload => drop_action). Change only the values here.
export const DROP_ACTION_OPTIONS = [
  { value: "AS_DROP", label: "Auto Dispose as AS_DROP" },
  { value: "SEND_NOTIFICATION", label: "Send Notification" },
  { value: "ROUTE_TO_FLOW", label: "Route To Flow" },
];

// The API returns flags as 1 / 0 (a boolean is handled too)
const isOn = (value) => value === true || Number(value) === 1;

// Some counts come as strings (e.g. "24"), so every number goes through this
const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

// API queue -> UI shape. If the backend field names change, edit only this function.
export const mapQueue = (item) => ({
  id: item.id,
  name: item.name ?? "",
  code: item.code ?? "",
  routing: item.strategy ?? "",
  isActive: isOn(item.is_active),
  level: toNumber(item.queue_level),
  dropTimeSeconds: toNumber(item.queue_timeout),
  dropAction: item.drop_action ?? "",
  agents: toNumber(item.total_agents),
  active: toNumber(item.logged_in_agents),
  totalChats: toNumber(item.total_conversations),
  waiting: toNumber(item.waiting_conversations),
  // The API does not send a capacity, so the card shows only the total
  chatCapacity: null,
});

export const mapQueues = (data) => (Array.isArray(data) ? data.map(mapQueue) : []);

// The numbers of a queue that change while chats move: UI field => field of the API / socket queue
const LIVE_FIELDS = {
  agents: "total_agents",
  active: "logged_in_agents",
  totalChats: "total_conversations",
  waiting: "waiting_conversations",
};

// Lays the live counters of the manager queue snapshot over the queues loaded from REST (matched by id).
// Name, strategy, level, drop action ... stay as loaded; a snapshot entry that does not have a counter
// (or has no matching queue) changes nothing.
//  queues : mapped queues (mapQueues)
//  items  : the list inside the snapshot (see useManagerQueue)
export function withLiveCounts(queues, items = []) {
  if (items.length === 0) return queues;

  const liveById = new Map(items.map((item) => [String(item.id ?? item.queue_id), item]));

  return queues.map((queue) => {
    const item = liveById.get(String(queue.id));
    if (!item) return queue;

    const live = {};
    Object.entries(LIVE_FIELDS).forEach(([key, field]) => {
      if (item[field] != null) live[key] = toNumber(item[field]);
    });
    return { ...queue, ...live };
  });
}

// "Sales Queue" -> "SALES_QUEUE" (used when the Code field is left empty)
export const toCode = (name) => name.trim().toUpperCase().replace(/\s+/g, "_");

// Modal values -> request body for POST / PUT. The field names follow the GET response.
// If the backend expects different names, edit only this function.
export const toPayload = (form) => ({
  name: form.name.trim(),
  code: form.code.trim() ? toCode(form.code) : toCode(form.name),
  strategy: form.routing,
  queue_level: Number(form.level) || 0,
  queue_timeout: Number(form.dropTimeSeconds) || 0,
  drop_action: form.dropAction,
  is_active: form.isActive ? 1 : 0,
});