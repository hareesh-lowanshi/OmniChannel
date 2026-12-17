import { Play } from "lucide-react";
import NodeShell from "./NodeShell";
import "./StartNode.css";

// Optional decorative start card (only has an output). In the current flow JSON
// the first step is marked with the "Start" badge instead.
export default function StartNode({ id, data = {}, selected }) {
  return (
    <NodeShell
      id={id}
      selected={selected}
      className="fd-start-node"
      icon={<Play size={16} />}
      title={data.title || "Start"}
      subtitle={data.label || "Flow begins here"}
      target={false}
    >
      <div className="fd-chips start-chips">
        <span className="fd-chip">{data.replies || "2 Replies"}</span>
        <span className="fd-chip">{data.status || "validation"}</span>
      </div>
    </NodeShell>
  );
}