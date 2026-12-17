import { Webhook } from "lucide-react";
import NodeShell from "./NodeShell";
import "./WebhookNode.css";

export default function WebhookNode({ id, data = {}, selected }) {
  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-webhook-node"
      icon={<Webhook size={16} />}
      title="Webhook"
      subtitle={`${data.method || "POST"} request`}
      tag={data.method || "POST"}
    >
      <div className="fd-code webhook-url">{data.url || "https://example.com/webhook"}</div>
      {data.saveAs && (
        <div className="fd-kv">
          <span>saveAs</span>
          <b>{data.saveAs}</b>
        </div>
      )}
    </NodeShell>
  );
}