// The API returns flags as 1 / 0 (a boolean is handled too)
const isOn = (value) => value === true || Number(value) === 1;

// API item -> UI shape. If the backend field names change, edit only this function.
export const mapDisposition = (item) => ({
  id: item.id,
  name: item.name ?? "",
  code: item.code ?? "",
  color: item.color ?? "#DC2626",
  status: isOn(item.is_active) ? "active" : "inactive",
  callback: isOn(item.is_callback),
  createdAt: item.created_at,
  updatedAt: item.updated_at,
});

export const mapDispositions = (data) => (Array.isArray(data) ? data.map(mapDisposition) : []);

// Modal values -> request body for POST / PUT.
// The modal keeps `callback` as a boolean and `status` as "active" | "inactive";
// the API expects is_callback / is_active as 1 / 0.
export const toPayload = (form) => ({
  name: form.name,
  code: form.code,
  color: form.color,
  is_callback: form.callback ? 1 : 0,
  is_active: form.status === "active" ? 1 : 0,
});