/**
 * Maps a single email template item from the API to the UI state shape.
 * Endpoint: GET /manager/email-templates
 */
export const mapEmailTemplate = (item) => ({
  id: item.id,
  name: item.name ?? "",
  category: item.category ?? "",
  type: (item.template_type ?? "HTML").toUpperCase(),
  status: item.is_active === 1 || item.is_active === true ? "active" : "inactive",
  subject: item.subject ?? "",
  htmlBody: item.body_html ?? "",
  textBody: item.body_text ?? "",
  fromName: item.from_name ?? "",
  fromEmail: item.from_email ?? "",
  replyTo: item.reply_to ?? "",
  params: item.param_count ?? 0,
  attachments: item.attachments || [],
});

export const mapEmailTemplates = (data) =>
  Array.isArray(data) ? data.map(mapEmailTemplate) : [];

/**
 * Converts frontend form state into the payload expected by PUT /manager/email-templates/:id
 */
export const toEmailTemplatePayload = (form) => ({
  name: form.name,
  category: form.category,
  template_type: form.type,
  is_active: form.status === "active" ? 1 : 0,
  subject: form.subject,
  body_html: form.type === "HTML" ? form.htmlBody : "",
  body_text: form.textBody,
  from_name: form.fromName || null,
  from_email: form.fromEmail || null,
  reply_to: form.replyTo || null,
  param_count: form.params,
});