// seconds => "1s" | "8m 54s" | "23h 59m 51s"
export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

// "2026-09-02 00:48:36" -> { date: "2/9/2026", time: "00:48:36" }.
// The backend sends no time zone, so the text is split instead of being converted through Date.
function splitDateTime(value) {
  if (!value) return null;
  const [datePart, timePart = ""] = String(value).split(/[ T]/);
  const [year, month, day] = datePart.split("-");
  if (!year || !month || !day) return null;
  return { date: `${Number(day)}/${Number(month)}/${year}`, time: timePart.slice(0, 8) };
}

// Sums the pause seconds of the rows by a name (agent or pause code), biggest first
function groupSeconds(rows, getName) {
  const totals = new Map();
  rows.forEach((r) => {
    const name = getName(r) || "Unknown";
    totals.set(name, (totals.get(name) ?? 0) + toNumber(r.total_pause_seconds));
  });
  return [...totals].map(([name, seconds]) => ({ name, seconds })).sort((a, b) => b.seconds - a.seconds);
}

// A donut shows at most 6 slices (the colours repeat after that): the rest are merged into "Others"
const MAX_DONUT_ITEMS = 6;
function topWithOthers(list) {
  if (list.length <= MAX_DONUT_ITEMS) return list;
  const head = list.slice(0, MAX_DONUT_ITEMS - 1);
  const others = list.slice(MAX_DONUT_ITEMS - 1).reduce((sum, d) => sum + d.seconds, 0);
  return [...head, { name: "Others", seconds: others }];
}

// API response -> { summary, rows } for the page.
// If the backend field names change, edit only this function.
export function mapAgentApr(res) {
  const s = res?.summary ?? {};
  const list = Array.isArray(res?.data) ? res.data : [];
  const pauseName = (r) => r.pause_name || r.pause_code;

  return {
    summary: {
      totalAgents: toNumber(s.total_agents),
      pauseCount: toNumber(s.pause_count),
      pauseSeconds: toNumber(s.total_pause_seconds),
      readySeconds: toNumber(s.ready_seconds),
      // the API sends no breakdown, so the donuts are built from the rows that were returned
      byAgent: topWithOthers(groupSeconds(list, (r) => r.agent_name)),
      byPauseCode: topWithOthers(groupSeconds(list, pauseName)),
    },
    rows: list.map((r) => ({
      id: [r.report_date, r.agent_id, r.pause_code_id ?? "none"].join("-"),
      date: r.report_date ?? "",
      agent: r.agent_name ?? "",
      agentId: r.agent_id != null ? `#${r.agent_id}` : "",
      pauseCode: pauseName(r) ?? "",
      pauseCount: toNumber(r.pause_count),
      active: toNumber(r.active_pause_count),
      firstPause: splitDateTime(r.first_pause_at),
      lastResume: splitDateTime(r.last_resume_at),
      pauseSeconds: toNumber(r.total_pause_seconds),
      readySeconds: toNumber(r.ready_seconds),
    })),
  };
}

// /manager/agents -> options of the Agents dropdown ({ value: user id, label: username })
export const mapAgentOptions = (data) =>
  Array.isArray(data) ? data.map((a) => ({ value: String(a.user_id ?? a.id), label: a.username ?? "" })) : [];

/* ---------------- CSV export (built in the browser from the rows on screen) ---------------- */

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const dateTimeText = (v) => (v ? `${v.date} ${v.time}` : "");

export function exportAprCsv(rows) {
  const head = [
    "Date", "Agent", "Agent ID", "Pause Code", "Pause Count", "Active",
    "First Pause", "Last Resume", "Pause Duration", "Ready Duration",
  ];
  const body = rows.map((r) => [
    r.date, r.agent, r.agentId, r.pauseCode, r.pauseCount, r.active,
    dateTimeText(r.firstPause), dateTimeText(r.lastResume),
    formatDuration(r.pauseSeconds), formatDuration(r.readySeconds),
  ]);
  const csv = [head, ...body].map((line) => line.map(csvCell).join(",")).join("\n");

  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "agent-apr-report.csv";
  a.click();
  URL.revokeObjectURL(url);
}