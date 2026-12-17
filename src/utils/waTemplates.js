// "Hello {{1}}" -> "Hello [1]" (variables are shown like this in the table preview)
export const fillPlaceholders = (text = "") =>
  String(text).replace(/\{\{\s*(\w+)\s*\}\}/g, "[$1]");

// Unique variables of a text, in order of appearance: "Hi {{1}} {{2}} {{1}}" -> ["1", "2"]
export const getVariables = (text = "") => {
  const found = [];
  for (const m of String(text).matchAll(/\{\{\s*(\w+)\s*\}\}/g)) {
    if (!found.includes(m[1])) found.push(m[1]);
  }
  return found;
};

// "Yash, ORD123" -> ["Yash", "ORD123"]
export const parseExamples = (text = "") =>
  String(text)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

// Replaces each variable with its example value (by order of appearance).
// A variable without an example is shown as [token].
export const applyExamples = (text = "", examples = []) => {
  const vars = getVariables(text);
  return String(text).replace(
    /\{\{\s*(\w+)\s*\}\}/g,
    (_, token) => examples[vars.indexOf(token)] ?? `[${token}]`
  );
};

// ISO timestamp (UTC, ends with "Z") -> { date: "4/8/2026", time: "9:32:58 PM" }
function splitStamp(value) {
  if (!value) return { date: "—", time: "—" };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: "—", time: "—" };
  return { date: d.toLocaleDateString("en-US"), time: d.toLocaleTimeString("en-US") };
}

// "POSITIONAL" -> "Positional"
const titleCase = (v) =>
  v ? String(v).toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : "";

// API response (the `data` array) -> rows for the table and the phone preview.
// If the backend field names change, edit only this function.
export function mapWaTemplates(data) {
  const list = Array.isArray(data) ? data : [];

  return list.map((t) => {
    const comps = Array.isArray(t.components_json) ? t.components_json : [];
    const buttons =
      Array.isArray(t.buttons_json) && t.buttons_json.length
        ? t.buttons_json
        : Array.isArray(t.buttons)
        ? t.buttons
        : [];
    const quality = String(t.quality_score || "").toLowerCase();
    const rejected = t.rejected_reason || "NONE";

    return {
      id: t.id,
      name: t.name ?? "",
      type: `${t.category ?? ""} | ${rejected}`, // e.g. "UTILITY | NONE"
      preview: fillPlaceholders(t.body_text ?? ""),
      language: t.language_code ?? "",
      status: String(t.status || "pending").toLowerCase(),
      // the API sends "UNKNOWN" until Meta rates the template; the UI shows it as "pending"
      quality: !quality || quality === "unknown" ? "pending" : quality,
      updatedAt: splitStamp(t.updated_at),
      metaUpdatedAt: splitStamp(t.meta_last_synced_at),
      rejectedReason: titleCase(rejected),
      parameterFormat: titleCase(t.parameter_format),
      metaTemplateId: t.meta_template_id ?? "—",

      // used by the phone preview
      headerType: t.header_type ?? "NONE", // NONE | TEXT | IMAGE | VIDEO | DOCUMENT
      headerText: t.header_text ?? "",
      headerMediaUrl: t.default_header_media_url ?? "",
      body: t.body_text ?? "",
      footer: t.footer_text ?? "",
      buttons,
      hasCallPermission: comps.some((c) => c.type === "CALL_PERMISSION_REQUEST"),
    };
  });
}