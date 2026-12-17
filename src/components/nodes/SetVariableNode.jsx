import { Variable } from "lucide-react";
import NodeShell from "./NodeShell";
import "./SetVariableNode.css";

export default function SetVariableNode({ id, data = {}, selected }) {
  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-variable-node"
      icon={<Variable size={16} />}
      title="Set Variable"
      subtitle={data.key || "variable_key"}
    >
      <div className="fd-kv">
        <span>Key</span>
        <b>{data.key || "-"}</b>
      </div>
      <div className="fd-kv">
        <span>Value</span>
        <b>{data.value || "-"}</b>
      </div>
    </NodeShell>
  );
}