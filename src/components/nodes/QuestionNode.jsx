import { HelpCircle } from "lucide-react";
import NodeShell from "./NodeShell";
import "./QuestionNode.css";

export default function QuestionNode({ id, data = {}, selected }) {
  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-question-node"
      icon={<HelpCircle size={16} />}
      title="Question"
      subtitle="Ask and wait for the reply"
    >
      {data.text ? <div className="fd-text">{data.text}</div> : <div className="fd-empty">Empty question</div>}
      <div className="fd-kv">
        <span>saveAs</span>
        <b>{data.saveAs || "-"}</b>
      </div>
    </NodeShell>
  );
}