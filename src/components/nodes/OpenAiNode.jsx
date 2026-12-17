import { Bot } from "lucide-react";
import NodeShell, { OutputPorts } from "./NodeShell";
import "./OpenAiNode.css";

// Compact card. The settings (model, temperature, persona, trigger words ...) are edited in the Inspector:
// click the card and its settings open there.
export default function OpenAiNode({ id, data = {}, selected }) {
  const model = data.model ?? "gpt-4.1-mini";
  const temperature = data.temperature ?? 0.4;
  const maxOutputTokens = data.max_output_tokens ?? 250;
  const saveAs = data.saveAs ?? "ai_reply";
  const persona = data.persona ?? "";
  const handoffOnMatch = data.handoffOnMatch ?? false;

  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-openai-node"
      icon={<Bot size={16} />}
      title="OpenAI"
      subtitle={`saveAs: ${saveAs}`}
      tag={model}
      source={false}
      footer={
        <OutputPorts
          ports={[
            { label: handoffOnMatch ? "Default (unused)" : "Next" },
            { id: "match", label: "Matched", tone: "match" },
            { id: "no_match", label: "No match", tone: "muted" },
          ]}
        />
      }
    >
      {persona ? <div className="fd-text">{persona}</div> : <div className="fd-empty">No persona set</div>}

      <div className="fd-chips">
        <span className="fd-chip">Temp {temperature}</span>
        <span className="fd-chip">{maxOutputTokens} tokens</span>
        {handoffOnMatch && <span className="fd-chip">Handoff on keyword</span>}
      </div>
    </NodeShell>
  );
}