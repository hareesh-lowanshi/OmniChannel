import { Command } from "lucide-react";
import NodeShell from "./NodeShell";
import "./PromptNode.css";

export default function PromptNode({ id, data = {}, selected }) {
  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-prompt-node"
      icon={<Command size={16} />}
      title="Prompt"
      subtitle={`saveAs: ${data.saveAs || "prompt"}`}
    >
      <div className="fd-code">{data.promptTemplate || "Build prompt from flow variables"}</div>
    </NodeShell>
  );
}