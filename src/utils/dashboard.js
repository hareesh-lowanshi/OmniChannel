const AGENT_READY_STATE = "READY";

export function timeAgo(iso) {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const diff = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// GET /manager/dashboard-stats => { total_open, total_closed, agent_states: [{ state, count }] }
// Only Active Chats and Agent Ready come from here. The other cards come from mapQueueSummary()
// (Chats in Queue, Avg. Wait Time) or stay undefined, so the card shows "—" instead of a misleading 0.
export function mapStats(data) {
  if (!data) return {};
  const ready = data.agent_states?.find((s) => s.state === AGENT_READY_STATE)?.count ?? 0;
  return {
    activeChats: data.total_open,
    agentReady: ready,
  };
}

// GET /manager/reports/queue-stats => summary (Chats in Queue + Avg. Wait Time cards)
// avg_wait_time is already formatted by the backend ("0s", "5m 12s", "32h 42m 17s"), so it is shown as is.
export function mapQueueSummary(body) {
  const s = body?.summary;
  if (!s) return {};
  return {
    chatsInQueue: s.queued_conversations,
    avgWaitTime: s.avg_wait_time,
  };
}

// Seconds => short text for a card: "663h 24m", "12m 5s", "40s"
export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${sec}s`;
  return `${sec}s`;
}

// GET /manager/reports/agent-apr => summary (Idle Time card)
// The backend has no "idle" field, so Idle Time = average pause time per agent in the date range
// (total_pause_seconds / total_agents). total_agents counts only agents that paused in the range,
// so 0 agents means nobody paused => "0s".
export function mapAprSummary(body) {
  const s = body?.summary;
  if (!s) return {};
  const agents = Number(s.total_agents) || 0;
  const pauseSeconds = Number(s.total_pause_seconds) || 0;
  return {
    idleTime: formatDuration(agents ? pauseSeconds / agents : 0),
  };
}

export function mapAgents(list = []) {
  return list.map((a) => ({
    id: a.user_id,
    name: a.username,
    initials: String(a.username ?? "?").slice(0, 2).toUpperCase(),
    status: a.state === "OFFLINE" ? "offline" : "online",
    statusLabel: a.state,
    code: a.code ?? "-",
    activeChats: a.active_chats ?? "-",
  }));
}

function feedSource(item) {
  if (item.type === "closed") return "closed";
  if (item.title?.startsWith("BOT")) return "bot";
  if (item.title?.startsWith("SYSTEM")) return "system";
  return "customer";
}

export function mapFeed(list = []) {
  return list.map((item) => ({
    id: item.id,
    source: feedSource(item),
    title: item.title,
    message: item.subtitle,
    time: timeAgo(item.created_at),
    actionLabel: item.status,
  }));
}

// Entries of the manager queue snapshot (see useManagerQueue) => rows of the Live Queue Panel
// (one row per waiting customer). The field names below are the expected ones; if the real payload differs,
// only this function needs to change. Entries without any customer field (for example a per-queue summary,
// which the Queue Management page uses) are skipped.
export function mapQueueRows(items = []) {
  return items
    .filter((q) => q.conversation_id != null || q.customer_name || q.visitor_name || q.customer_phone || q.phone)
    .map((q, index) => ({
      id: q.conversation_id ?? q.id ?? index,
      customerName: q.customer_name ?? q.visitor_name ?? q.name ?? "-",
      customerPhone: q.customer_phone ?? q.phone ?? q.mobile ?? "-",
      queue: q.queue_name ?? q.queue ?? "-",
      wait: q.wait_time ?? q.wait ?? "-",
      dropTime: q.drop_time ?? q.dropTime ?? "-",
      remaining: q.remaining_time ?? q.remaining ?? "-",
      status: String(q.status ?? "waiting").toLowerCase(),
    }));
}

// Total of the waiting chats of every queue in the manager queue snapshot (the "Chats in Queue" card).
// The socket snapshot may send "waiting_conversations", the REST queue-stats sends "queued_conversations",
// so both are read. Returns undefined when there are no per-queue counters, so the page falls back to
// the REST value (mapQueueSummary).
export function countWaiting(items = []) {
  const value = (q) => q.waiting_conversations ?? q.queued_conversations;
  const counted = items.filter((q) => value(q) != null);
  if (counted.length === 0) return undefined;
  return counted.reduce((sum, q) => sum + (Number(value(q)) || 0), 0);
}

// Client-side search: keeps items where any of the given fields contains the query
export function filterBySearch(list, query, fields) {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((item) =>
    fields.some((f) => String(item[f] ?? "").toLowerCase().includes(q))
  );
}