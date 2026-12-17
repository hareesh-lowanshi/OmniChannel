import { Bell } from "lucide-react";
import NodeShell from "./NodeShell";
import "./NotificationNode.css";

const TARGET_LABELS = {
  assigned_agent: "Assigned agent",
  all_agents: "All agents",
  managers: "Managers",
  admins: "Admins",
  conversation: "Conversation room",
};

export default function NotificationNode({ id, data = {}, selected }) {
  const targetLabel = TARGET_LABELS[data.target] || "Selected users";

  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-notify-node"
      icon={<Bell size={16} />}
      title="Notification"
      subtitle={targetLabel}
    >
      <b className="notify-title">{data.title || "Flow notification"}</b>
      <div className="fd-text">{data.message || "Notify selected users or conversation"}</div>
    </NodeShell>
  );
}