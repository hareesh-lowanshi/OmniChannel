import { Send } from "lucide-react";
import NodeShell from "./NodeShell";
import "./EmailSendNode.css";

// Sends a reply on the current email thread. A blank subject becomes
// "Re: <thread subject>" at runtime, so it is shown as inherited here.
export default function EmailSendNode({ id, data = {}, selected }) {
  const hasHtml = Boolean(String(data.body_html || "").trim());

  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-email-send-node"
      icon={<Send size={16} />}
      title="Email Send"
      subtitle={hasHtml ? "HTML reply" : "Plain-text reply"}
    >
      <div className="fd-kv email-subject">
        <span>Subject</span>
        <b>{data.subject ? data.subject : "Re: (thread subject)"}</b>
      </div>
      <div className="fd-text email-text">{data.text || data.body_html || "Configure this reply"}</div>
    </NodeShell>
  );
}