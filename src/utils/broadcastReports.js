/**
 * Maps the raw Broadcast Analytics API response to the clean UI report structure.
 * Endpoint: GET /manager/broadcast/analytics
 */
export const mapBroadcastReport = (data) => {
  if (!data) return null;

  const summary = data.summary || {};
  
  // 1. Summary Stats
  const stats = {
    total: summary.total_recipients ?? 0,
    sent: summary.sent_count ?? 0,
    delivered: summary.delivered_count ?? 0,
    deliveredRate: summary.delivery_rate ?? 0,
    read: summary.read_count ?? 0,
    readRate: summary.read_rate ?? 0,
    failed: summary.failed_count ?? 0,
    failedRate: summary.failed_rate ?? 0,
    pending: summary.pending_count ?? 0,
  };

  // 2. Campaign Report Rows
  const campaigns = (data.campaigns || []).map((c) => ({
    id: c.id,
    campaign: c.campaign_name || "—",
    template: c.template_name || "—",
    status: c.status || "DRAFT",
    created: c.created_at ? new Date(c.created_at).toLocaleString() : "—",
    total: c.total_recipients ?? 0,
    sent: Number(c.sent_count ?? 0),
    delivered: Number(c.delivered_count ?? 0),
    read: Number(c.read_count ?? 0),
    failed: Number(c.failed_count ?? 0),
    deliveredRate: c.delivery_rate ?? 0,
    readRate: c.read_rate ?? 0,
    failedRate: c.failed_rate ?? 0,
  }));

  // 3. Template Analytics Rows
  const templates = (data.templates || []).map((t) => ({
    id: t.template_id,
    template: t.template_name || "—",
    campaigns: t.campaign_count ?? 0,
    total: Number(t.total_recipients ?? 0),
    sent: Number(t.sent_count ?? 0),
    delivered: Number(t.delivered_count ?? 0),
    read: Number(t.read_count ?? 0),
    failed: Number(t.failed_count ?? 0),
    deliveredRate: t.delivery_rate ?? 0,
    readRate: t.read_rate ?? 0,
  }));

  // 4. Date-wise Analytics Rows
  const dates = (data.daily || []).map((d, index) => {
    const dateStr = d.report_date ? new Date(d.report_date).toLocaleDateString() : "—";
    return {
      id: index + 1,
      date: dateStr,
      campaigns: d.campaign_count ?? 0,
      total: Number(d.total_recipients ?? 0),
      sent: Number(d.sent_count ?? 0),
      delivered: Number(d.delivered_count ?? 0),
      read: Number(d.read_count ?? 0),
      failed: Number(d.failed_count ?? 0),
      deliveredRate: d.delivery_rate ?? 0,
      readRate: d.read_rate ?? 0,
    };
  });

  // 5. Recipient Delivery Rows
  const recipients = (data.recipients || []).map((r) => ({
    id: r.id,
    campaign: r.campaign_name || "—",
    phone: r.phone || "—",
    name: r.name || "—",
    status: r.status || "PENDING",
    sent: r.sent_at ? "Yes" : "—",
    delivered: r.delivered_at ? "Yes" : "—",
    read: r.read_at ? "Yes" : "—",
    error: r.error_message || "—",
  }));

  return { stats, campaigns, templates, dates, recipients };
};