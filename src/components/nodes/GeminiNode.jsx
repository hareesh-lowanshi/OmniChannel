import { Sparkles } from "lucide-react";
import NodeShell, { OutputPorts } from "./NodeShell";
import "./GeminiNode.css";

// Three outputs only when the node holds a conversation (handoffOnMatch);
// otherwise a plain single output.
export default function GeminiNode({ id, data = {}, selected }) {
  const holding = Boolean(data.handoffOnMatch);

  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-gemini-node"
      icon={<Sparkles size={16} />}
      title="Gemini"
      subtitle={data.model || "gemini-1.5-flash"}
      source={!holding}
      footer={
        holding ? (
          <OutputPorts
            ports={[
              { label: "Default (unused)" },
              { id: "match", label: "Matched", tone: "match" },
              { id: "no_match", label: "No match", tone: "muted" },
            ]}
          />
        ) : null
      }
    >
      <div className="fd-text">{data.promptTemplate || data.text || "AI response step"}</div>
      {data.saveAs && (
        <div className="fd-kv">
          <span>saveAs</span>
          <b>{data.saveAs}</b>
        </div>
      )}
    </NodeShell>
  );
}