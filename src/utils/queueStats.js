// Shows "—" for missing values; 0 stays "0"
const show = (value) => (value === null || value === undefined || value === "" ? "—" : String(value));

// API response -> { stats, rows } for the page.
// If the backend field names change, edit only this function.
export function mapQueueStats(res) {
  const s = res?.summary ?? {};
  const list = Array.isArray(res?.data) ? res.data : [];

  return {
    stats: {
      totalConversations: show(s.total_conversations),
      queuedNow: show(s.queued_conversations),
      averageWait: show(s.avg_wait_time),
      averageFirstResponse: show(s.avg_first_response_time),
      averageHandling: show(s.avg_handling_time),
      averageConversation: show(s.avg_conversation_time),
      dropped: show(s.dropped_conversations),
      slaBreached: show(s.sla_breached_conversations),
    },
    rows: list.map((q) => ({
      id: q.queue_id,
      queue: q.queue_name ?? "",
      agents: `${q.logged_in_agents ?? 0} / ${q.total_agents ?? 0}`,
      total: show(q.total_conversations),
      open: show(q.open_conversations),
      queued: show(q.queued_conversations),
      assigned: show(q.assigned_conversations),
      closed: show(q.closed_conversations),
      dropped: show(q.dropped_conversations),
      slaBreach: show(q.sla_breached_conversations),
      avgWait: show(q.avg_wait_time),
      firstResponse: show(q.avg_first_response_time),
      avgHandling: show(q.avg_handling_time),
      avgConversation: show(q.avg_conversation_time),
    })),
  };
}