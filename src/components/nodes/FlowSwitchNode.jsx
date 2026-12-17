import { ArrowRightLeft } from "lucide-react";
import NodeShell from "./NodeShell";
import "./FlowSwitchNode.css";

// "Go To Flow": hands the conversation over to another flow.
export default function FlowSwitchNode({ id, data = {}, selected }) {
  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-flowswitch-node"
      icon={<ArrowRightLeft size={16} />}
      title="Go To Flow"
      subtitle={data.targetFlowName || "Select target flow"}
    >
      <div className="fd-text">{data.text || "Switch conversation to another flow"}</div>
    </NodeShell>
  );
}