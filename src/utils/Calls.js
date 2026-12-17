// Helpers for the My Calls page.

export const formatDuration = (sec = 0) => {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// e.g. "11/17/2026, 11:36:56 AM" (shown in the browser's local time)
export const formatWhen = (iso) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleString("en-US", { dateStyle: "short", timeStyle: "medium" }) : "—";
};

// local YYYY-MM-DD (used by the date filters)
export const toDateKey = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

// Outcome values (the Outcome filter and badges use these)
export const OUTCOMES = [
  { value: "in_progress", label: "In progress" },
  { value: "answered", label: "Answered" },
  { value: "missed", label: "Missed" },
  { value: "declined", label: "Declined" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

export const outcomeLabel = (value) => OUTCOMES.find((o) => o.value === value)?.label ?? String(value ?? "—");

// "ANSWERED" -> "answered", "IN PROGRESS" -> "in_progress"
const normalizeOutcome = (v) => String(v ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");

/**
 * GET /agent/calls row -> row used by the UI (change field names here only).
 * Row: { id, extension, direction: "INBOUND"|"OUTBOUND", remote_number, remote_name, outcome: "ANSWERED"|"MISSED"|...,
 *        started_at (UTC ISO), ring_seconds, talk_seconds, disposition_id, notes, is_live, ... }
 */
export const toCall = (r) => ({
  id: r.id,
  direction: String(r.direction ?? "").toUpperCase() === "INBOUND" ? "inbound" : "outbound",
  name: r.remote_name || "",
  number: r.remote_number || "",
  extension: r.extension || "",
  startedAt: r.started_at,
  ringSec: Number(r.ring_seconds) || 0,
  talkSec: Number(r.talk_seconds) || 0,
  outcome: r.is_live ? "in_progress" : normalizeOutcome(r.outcome),
  notes: r.notes || "",
  disposition: r.disposition_id == null ? "" : String(r.disposition_id),
});