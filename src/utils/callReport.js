// utils/callReport.js
// Everything the Call Report page needs lives in this one file
// (formatting, outcomes, sources, row mapping, filters, stats, CSV export).

/* ---------------- formatting ---------------- */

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
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/* ---------------- option lists ---------------- */

export const DIRECTIONS = [
  { value: "inbound", label: "Inbound" },
  { value: "outbound", label: "Outbound" },
];

export const directionLabel = (value) => DIRECTIONS.find((d) => d.value === value)?.label ?? (value || "—");

export const OUTCOMES = [
  { value: "in_progress", label: "In progress" },
  { value: "answered", label: "Answered" },
  { value: "missed", label: "Missed" },
  { value: "declined", label: "Declined" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

export const outcomeLabel = (value) => OUTCOMES.find((o) => o.value === value)?.label ?? String(value || "—");

export const SOURCES = [
  { value: "softphone", label: "Softphone" },
  { value: "pbx", label: "PBX (CDR)" },
];

export const sourceLabel = (value) => SOURCES.find((s) => s.value === value)?.label ?? (value || "—");

/** Columns that the settings (gear) menu can show / hide */
export const REPORT_COLUMNS = [
  { key: "agent", label: "Agent" },
  { key: "caller", label: "Caller" },
  { key: "extension", label: "Extension" },
  { key: "when", label: "When" },
  { key: "ring", label: "Ring (s)" },
  { key: "talk", label: "Talk (s)" },
  { key: "outcome", label: "Outcome" },
  { key: "sip", label: "SIP" },
  { key: "source", label: "Source" },
  { key: "notes", label: "Notes" },
];

/* ---------------- row mapping ---------------- */

// "ANSWERED" -> "answered", "IN PROGRESS" -> "in_progress"
const normalizeOutcome = (v) => String(v ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");

// "SOFTPHONE" -> "softphone", "PBX" / "CDR" / "pbx_cdr" -> "pbx"
const toSource = (value) => {
  const s = String(value ?? "").toLowerCase();
  return s.includes("pbx") || s.includes("cdr") ? "pbx" : "softphone";
};

/**
 * GET /manager/calls row -> row used by the UI (change field names here only).
 * Row: { id, user_name, extension, direction: "INBOUND"|"OUTBOUND", remote_number, remote_name,
 *        outcome: "ANSWERED"|"MISSED"|..., sip_code, started_at (UTC ISO), source: "SOFTPHONE"|...,
 *        ring_seconds, talk_seconds, disposition_id, notes, is_live, ... }
 */
export const toReportCall = (r) => ({
  id: r.id,
  direction: String(r.direction ?? "").toUpperCase() === "INBOUND" ? "inbound" : "outbound",
  agent: r.user_name || r.agent_name || r.username || "",
  name: r.remote_name || "",
  number: r.remote_number || "",
  extension: r.extension || "",
  startedAt: r.started_at,
  ringSec: Number(r.ring_seconds) || 0,
  talkSec: Number(r.talk_seconds) || 0,
  outcome: r.is_live ? "in_progress" : normalizeOutcome(r.outcome),
  sip: r.sip_code == null ? "" : String(r.sip_code),
  source: toSource(r.source),
  notes: r.notes || "",
  disposition: r.disposition_id == null ? "" : String(r.disposition_id),
});

/* ---------------- filters ---------------- */

export const EMPTY_FILTERS = {
  direction: "all",
  agent: "",
  caller: "",
  extension: "",
  from: "",
  to: "",
  ringMin: "",
  ringMax: "",
  talkMin: "",
  talkMax: "",
  outcome: "all",
  sip: "",
  source: "all",
  notes: "",
};

const has = (value, q) => String(value ?? "").toLowerCase().includes(String(q ?? "").trim().toLowerCase());

// "" or not a number -> null (filter is off)
const toNum = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));

/** true if the call passes the search box AND every column filter */
export const matchesFilters = (c, f, search = "") => {
  if (
    search.trim() &&
    ![
      c.agent, c.name, c.number, c.extension, c.sip, c.notes,
      outcomeLabel(c.outcome), sourceLabel(c.source), directionLabel(c.direction),
    ].some((v) => has(v, search))
  )
    return false;

  if (f.direction !== "all" && c.direction !== f.direction) return false;
  if (f.outcome !== "all" && c.outcome !== f.outcome) return false;
  if (f.source !== "all" && c.source !== f.source) return false;

  if (f.agent.trim() && !has(c.agent, f.agent)) return false;
  if (f.caller.trim() && !has(c.name, f.caller) && !has(c.number, f.caller)) return false;
  if (f.extension.trim() && !has(c.extension, f.extension)) return false;
  if (f.sip.trim() && !has(c.sip, f.sip)) return false;
  if (f.notes.trim() && !has(c.notes, f.notes)) return false;

  if (f.from || f.to) {
    const day = toDateKey(c.startedAt);
    if (!day) return false;
    if (f.from && day < f.from) return false;
    if (f.to && day > f.to) return false;
  }

  const ringMin = toNum(f.ringMin), ringMax = toNum(f.ringMax);
  const talkMin = toNum(f.talkMin), talkMax = toNum(f.talkMax);
  if (ringMin !== null && c.ringSec < ringMin) return false;
  if (ringMax !== null && c.ringSec > ringMax) return false;
  if (talkMin !== null && c.talkSec < talkMin) return false;
  if (talkMax !== null && c.talkSec > talkMax) return false;

  return true;
};

/* ---------------- stats (on the FILTERED list) ---------------- */

export const buildStats = (list) => {
  const answered = list.filter((c) => c.outcome === "answered").length;
  const talkSec = list.reduce((sum, c) => sum + c.talkSec, 0);
  return {
    total: list.length,
    answered,
    missed: list.filter((c) => c.outcome === "missed").length,
    inbound: list.filter((c) => c.direction === "inbound").length,
    outbound: list.filter((c) => c.direction === "outbound").length,
    talkSec,
    avgSec: answered ? talkSec / answered : 0,
  };
};

/* ---------------- CSV export ---------------- */

/** Download the given rows as a CSV file (opens fine in Excel, UTF-8 BOM included) */
export function exportCallsCsv(list, fileName = "call-report.csv") {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = [
    "Direction", "Agent", "Caller name", "Caller number", "Extension", "When",
    "Ring (s)", "Talk (s)", "Outcome", "SIP", "Source", "Notes",
  ];
  const lines = list.map((c) =>
    [
      directionLabel(c.direction), c.agent, c.name, c.number, c.extension, formatWhen(c.startedAt),
      c.ringSec, c.talkSec, outcomeLabel(c.outcome), c.sip, sourceLabel(c.source), c.notes,
    ]
      .map(esc)
      .join(",")
  );

  const csv = "\uFEFF" + [head.map(esc).join(","), ...lines].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}