export const mapWaTemplate = (item) => ({
  id: item.id,
  name: item.name ?? item.template_name ?? "",
  type: `${item.category ?? "UTILITY"}_${item.language_code ?? "en"}_${item.header_type ?? "NONE"}`,
  preview: item.body_text ?? "",
  status: (item.status ?? "APPROVED").toLowerCase(),
  category: item.category,
  languageCode: item.language_code,
  headerType: item.header_type,
  headerImage: item.header_type === "IMAGE" ? item.default_header_media_url : null,
  components: item.components_json || [],
});

export const mapWaTemplates = (data) =>
  Array.isArray(data) ? data.map(mapWaTemplate) : [];

export const mapBroadcastCampaign = (item) => ({
  id: item.id,
  name: item.campaign_name ?? item.name ?? "Untitled Campaign",
  template: item.template_name ?? item.template ?? "—",
  status: (item.status ?? "scheduled").toLowerCase(),
  total: item.total_count ?? item.total_recipients ?? item.total ?? 0,
  sent: item.sent_count ?? item.sent ?? 0,
  delivered: item.delivered_count ?? item.delivered ?? 0,
  read: item.read_count ?? item.read ?? 0,
  failed: item.failed_count ?? item.failed ?? 0,
  createdAt: item.created_at,
});

export const mapBroadcastCampaigns = (data) =>
  Array.isArray(data) ? data.map(mapBroadcastCampaign) : [];

// "2026-11-02T15:30" -> "2026-11-02 15:30:00"
// TODO: confirm the format and timezone with the backend.
const toScheduleString = (value) => (value ? `${value.replace("T", " ")}:00` : undefined);

export const toCampaignPayload = (form) => {
  const schedule = !!form.scheduleLater && !!form.scheduledAt;
  return {
    campaign_name: form.campaignName,
    template_id: form.selectedTemplate?.id,
    safe_sending: {
      batch_size: Number(form.safeSending?.batchSize),
      min_delay_ms: Number(form.safeSending?.minDelayMs),
      max_delay_ms: Number(form.safeSending?.maxDelayMs),
      daily_limit: Number(form.safeSending?.dailyLimit),
    },
    recipients: (form.recipients || []).map((r) => ({
      phone: r.phone,
      name: r.name,
      body_params: r.bodyParams,
    })),
    schedule_later: schedule,
    scheduled_at: schedule ? toScheduleString(form.scheduledAt) : undefined,
  };
};