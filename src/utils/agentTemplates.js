// Reads the text of one component ("HEADER" | "BODY" | "FOOTER") from the Meta-style components array
function fromComponents(components, type) {
  let list = components;
  if (typeof list === "string") {
    try {
      list = JSON.parse(list);
    } catch {
      return "";
    }
  }
  if (!Array.isArray(list)) return "";
  return list.find((c) => String(c.type).toUpperCase() === type)?.text ?? "";
}

// Templates API => [{ id, name, language, label, header, body, footer }]
// label is what the dropdown and the preview show, e.g. "fone_uti_12 (en)".
// If the backend field names change, edit only this function.
export function mapTemplates(list) {
  if (!Array.isArray(list)) return [];

  return list
    .map((t) => {
      const name = t.name ?? t.template_name ?? "";
      const language = t.language ?? t.language_code ?? t.lang ?? "";

      return {
        id: t.id ?? t.template_id ?? name,
        name,
        language,
        label: language ? `${name} (${language})` : name,
        header: t.header_text ?? t.header ?? fromComponents(t.components, "HEADER"),
        body: t.body_text ?? t.body ?? t.text ?? t.content ?? fromComponents(t.components, "BODY"),
        footer: t.footer_text ?? t.footer ?? fromComponents(t.components, "FOOTER"),
                headerType: String(t.header_type ?? "").toLowerCase(), // "image" | "video" | "document"
        mediaUrl: t.default_header_media_url ?? "",
      };
    })
    .filter((t) => t.name);
}