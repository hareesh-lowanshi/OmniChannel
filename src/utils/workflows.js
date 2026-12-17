// Helpers for the All Workflows page (manager).
// TEMPORARY mock data at the bottom: delete WORKFLOWS_MOCK when it is not needed any more.
import { toFlow } from "./flows";

export const WORKFLOW_STATUSES = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
];

export const statusLabel = (value) => WORKFLOW_STATUSES.find((s) => s.value === value)?.label ?? String(value ?? "—");

// 1 -> "1 Node", 3 -> "3 Nodes"
export const nodesLabel = (count) => `${count} ${count === 1 ? "Node" : "Nodes"}`;

const validDate = (iso) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d : null;
};

// ISO date -> "Modified 5 min ago" / "Modified 3 days ago"; no usable date -> "Modified recently"
export function formatModified(iso) {
  const d = validDate(iso);
  if (!d) return "Modified recently";

  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "Modified just now";
  if (mins < 60) return `Modified ${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Modified ${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `Modified ${days} day${days === 1 ? "" : "s"} ago`;
  return `Modified ${d.toLocaleDateString("en-US")}`;
}

// Last column of the table: "Modified 5 min ago" when the API sends an update time,
// else "Created 17 Sep 2026" (the API sends only the created time for now)
export function formatLastChange(modifiedAt, createdAt) {
  if (validDate(modifiedAt)) return formatModified(modifiedAt);

  const created = validDate(createdAt);
  if (created) {
    return `Created ${created.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`;
  }
  return "—";
}

// API row (GET /manager/flows) -> row of the workflows table
export const toWorkflow = (row) => {
  const flow = toFlow(row);
  return {
    id: flow.id,
    name: flow.name,
    description: flow.description,
    channel: flow.channelLabel, // "WhatsApp" | "Website Widget"
    keywords: flow.triggerWords, // empty => "Default"
    status: flow.isActive ? "published" : "draft",
    nodes: flow.nodeCount,
    modifiedAt: row.updated_at ?? null,
    createdAt: flow.createdAt,
  };
};

/* ---------------- TEMPORARY mock data ---------------- */

const f = (id, name, description, channel, keywords, status, nodes) => ({
  id,
  name,
  description,
  channel,
  keywords, // start keywords; empty => "Default"
  status,
  nodes,
  modifiedAt: null,
  createdAt: null,
});

export const WORKFLOWS_MOCK = [
  f(18, "New Flow", "Hello 👋", "WhatsApp", [], "draft", 3),
  f(16, "Whatsapp Welcome", "Hello 👋", "WhatsApp", ["Hi", "Hello", "Hi There"], "published", 3),
  f(10, "LYNNA WELCOME", "Hello 👋", "Website Widget", ["hii", "Hello"], "published", 4),
];