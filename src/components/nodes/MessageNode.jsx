import { MessageSquare } from "lucide-react";
import NodeShell from "./NodeShell";
import "./MessageNode.css";

export default function MessageNode({ id, data = {}, selected }) {
  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-message-node"
      icon={<MessageSquare size={16} />}
      title="Message"
      subtitle="Send a text reply"
    >
      {data.text ? <div className="fd-text">{data.text}</div> : <div className="fd-empty">Empty message</div>}
    </NodeShell>
  );
}