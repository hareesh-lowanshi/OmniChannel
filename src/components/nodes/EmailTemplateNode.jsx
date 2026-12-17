import { FileText } from "lucide-react";
import NodeShell from "./NodeShell";
import "./EmailTemplateNode.css";

// Sends a saved email template, merging {{1}}..{{n}} from bodyParams.
export default function EmailTemplateNode({ id, data = {}, selected }) {
  const params = Array.isArray(data.bodyParams) ? data.bodyParams : [];

  return (
    <NodeShell
      id={id}
      selected={selected}
      isStart={data.isStart}
      className="fd-email-template-node"
      icon={<FileText size={16} />}
      title="Email Template"
      subtitle={data.templateName || "Select a template"}
    >
      {params.length ? (
        <div className="fd-chips tpl-params">
          {params.map((param, index) => (
            <span key={index} className="fd-chip">
              {index + 1}: {param || "—"}
            </span>
          ))}
        </div>
      ) : (
        <div className="fd-empty">No merge parameters</div>
      )}
    </NodeShell>
  );
}