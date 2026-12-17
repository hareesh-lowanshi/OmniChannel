import { Headphones } from "lucide-react";
import NodeShell from "./NodeShell";
import "./HandoffNode.css";

function priorityLabel(val) {
  if (val >= 8) return "VIP";
  if (val >= 6) return "High";
  if (val >= 3) return "Normal";
  return "Low";
}

// Terminal node: hands the conversation to a human, so it has no output dot.
export default function HandoffNode({ id, data = {}, selected }) {
  const mode = String(data.mode || "AUTO_ASSIGN").toUpperCase();

  const isQueue = mode === "QUEUE";
  const isAutoAssign = mode === "AUTO_ASSIGN";
  const isOpen = mode === "OPEN";

  const modeLabel = isQueue ? "QUEUE" : isOpen ? "OPEN" : "AUTO";
  const queueDisplay = data.queueName || data.queueCode || data.queueId || "Not Set";

  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-handoff-node"
      icon={<Headphones size={16} />}
      title="Handoff"
      subtitle="Hand off to a human agent"
      tag={modeLabel}
      source={false}
    >
      <div className="fd-text handoff-message">{data.text || "Connecting..."}</div>

      <div className="fd-kv">
        <span>Mode</span>
        <b>{modeLabel}</b>
      </div>

      {isQueue && (
        <div className="fd-kv">
          <span>Queue</span>
          <b>{queueDisplay}</b>
        </div>
      )}

      {isAutoAssign && (
        <div className="fd-kv">
          <span>Routing</span>
          <b>Least busy agent</b>
        </div>
      )}

      {isOpen && (
        <div className="fd-kv">
          <span>Routing</span>
          <b>Open / manual pickup</b>
        </div>
      )}

      {data.stickyAgent && (
        <div className="fd-kv">
          <span>Sticky</span>
          <b>Enabled</b>
        </div>
      )}

      {data.queuePriority !== undefined && (
        <div className="fd-kv">
          <span>Priority</span>
          <b>
            {priorityLabel(data.queuePriority)} ({data.queuePriority})
          </b>
        </div>
      )}
    </NodeShell>
  );
}