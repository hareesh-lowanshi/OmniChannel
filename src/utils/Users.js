// Helpers for the Users page (manager).

export const MIN_PASSWORD_LENGTH = 8;

export const USER_ROLES = [
  { value: "agent", label: "Agent" },
  { value: "manager", label: "Manager" },
];

// `value` is what the backend stores and returns (case matters), `label` is shown in the dropdown
export const USER_CHANNELS = [
  { value: "WEB", label: "Website Widget" },
  { value: "WhatsApp", label: "WhatsApp" },
  { value: "Email", label: "Email" },
];

export const roleLabel = (value) => USER_ROLES.find((r) => r.value === value)?.label ?? String(value ?? "—");
// the table shows the stored value as it is (WEB / WhatsApp / Email)
export const channelShort = (value) => value || "—";

// e.g. "10/6/2026, 2:39:33 PM" (browser's local time)
export const formatCreated = (iso) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleString("en-US") : "—";
};

/**
 * GET /manager/users row -> row used by the UI (change field names here only).
 * Row: { id, username, role: "agent"|"manager", is_active: 1|0, channel: "WEB"|"WhatsApp"|"Email",
 *        created_at (UTC ISO), display_name, email, mobile, tenant_id }
 */
export const toUser = (r) => ({
  id: r.id,
  username: r.username || "",
  email: r.email || "",
  displayName: r.display_name || "",
  mobile: r.mobile || "",
  role: String(r.role ?? "").toLowerCase(),
  channel: r.channel || "",
  active: Boolean(Number(r.is_active)),
  createdAt: r.created_at,
});

/**
 * Side panel values -> body of POST /manager/users and PUT /manager/users/:id.
 * values: { username, role, channel, active, password? }  (password is sent only when it is filled)
 * TODO: confirm the field names with the backend (Network tab => Payload).
 */
export const toPayload = (values) => ({
  username: values.username,
  role: values.role,
  channel: values.channel,
  is_active: values.active ? 1 : 0,
  ...(values.password ? { password: values.password } : {}),
});

/* ---------------- CSV export (built in the browser from the rows on screen, like the APR report) ---------------- */

const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

// rows (as shown in the table) -> CSV text
export function usersToCsv(rows) {
  const head = ["Username", "Email", "Role", "Channel", "Status", "Created"];
  const body = rows.map((u) => [
    u.username,
    u.email,
    roleLabel(u.role),
    channelShort(u.channel),
    u.active ? "Active" : "Inactive",
    formatCreated(u.createdAt),
  ]);
  return [head, ...body].map((line) => line.map(csvCell).join(",")).join("\n");
}

// Downloads the rows that are on screen (after the filters) as users_YYYY-MM-DD.csv
export function exportUsersCsv(rows) {
  const url = URL.createObjectURL(new Blob([usersToCsv(rows)], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `users_${new Date().toLocaleDateString("en-CA")}.csv`; // en-CA = YYYY-MM-DD in local time
  a.click();
  URL.revokeObjectURL(url);
}

// Saves the CSV Blob that GET /manager/users/export returned as users_YYYY-MM-DD.csv
export function downloadUsersCsv(blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `users_${new Date().toLocaleDateString("en-CA")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}