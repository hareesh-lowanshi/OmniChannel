/**
 * Maps a single email campaign item from the API response to the UI shape.
 * Endpoint: GET /manager/email-campaigns
 */
export const mapEmailCampaign = (item) => ({
  id: item.id,
  tenantId: item.tenant_id,
  name: item.campaign_name ?? "Untitled Campaign",
  subject: item.subject ?? "—",
  status: item.status ? item.status.charAt(0) + item.status.slice(1).toLowerCase() : "Draft",
  progress: `${item.sent_count ?? 0} / ${item.total_count ?? 0}`,
  sentCount: item.sent_count ?? 0,
  totalCount: item.total_count ?? 0,
  failedCount: item.failed_count ?? 0,
  created: item.created_at ? new Date(item.created_at).toLocaleString("en-US") : "—",
  scheduledAt: item.scheduled_at,
});

export const mapEmailCampaigns = (data) =>
  Array.isArray(data) ? data.map(mapEmailCampaign) : [];