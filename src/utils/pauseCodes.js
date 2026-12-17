const pad = (n) => String(n).padStart(2, "0");

// "2026-06-17T11:41:47.000Z" -> "17/06/26"
export function formatCreatedOn(iso) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "-";
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`;
}

// The API returns is_active as 1 / 0 (a boolean is handled too)
const isActive = (value) => value === true || Number(value) === 1;

// API item -> UI shape. If the backend field names change, edit only this function.
export const mapPauseCode = (item) => ({
  id: item.id,
  name: item.name ?? "",
  code: item.code ?? "",
  description: item.description ?? "",
  color: item.color ?? "#232323",
  status: isActive(item.is_active) ? "active" : "inactive",
  createdOn: formatCreatedOn(item.created_at),
});

export const mapPauseCodes = (data) => (Array.isArray(data) ? data.map(mapPauseCode) : []);

// Modal form values -> request body for POST / PUT.
// The modal keeps a "status" string ("active" | "inactive"); the API expects is_active as 1 / 0.
export const toPayload = (form) => ({
  name: form.name,
  code: form.code,
  description: form.description,
  color: form.color,
  is_active: form.status === "active" ? 1 : 0,
});