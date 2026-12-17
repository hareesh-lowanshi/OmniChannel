import { ListChecks } from "lucide-react";
import NodeShell, { OutputPorts } from "./NodeShell";
import "./ChoiceNode.css";

// Every choice has its own output (opt_<index>) along the bottom edge.
export default function ChoiceNode({ id, data = {}, selected }) {
  const choices = data.choices || [];

  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-choice-node"
      icon={<ListChecks size={16} />}
      title="Choice"
      subtitle="User selection step"
      tag={`${choices.length} options`}
      source={false}
      footer={
        choices.length ? (
          <OutputPorts
            ports={choices.map((c, i) => ({ id: `opt_${i}`, label: c.label || `Option ${i + 1}` }))}
          />
        ) : null
      }
    >
      <div className="fd-text">{data.text || "Choose..."}</div>
      <div className="fd-kv">
        <span>saveAs</span>
        <b>{data.saveAs || "-"}</b>
      </div>
      {!choices.length && <div className="fd-empty choice-hint">Add choices in the Inspector</div>}
    </NodeShell>
  );
}