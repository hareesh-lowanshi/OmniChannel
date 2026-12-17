import { useEffect } from "react";
import { Handle, NodeToolbar, Position, useNodeId, useReactFlow, useUpdateNodeInternals } from "@xyflow/react";
import { Trash2 } from "lucide-react";
import "./nodeBase.css";

/**
 * Common frame of every card: header, body, top "in" dot, bottom "out" dot,
 * "Start" badge and the Delete button when the card is selected.
 *
 *  target / source : show the top / bottom dot (default true)
 *  footer          : extra content at the bottom, e.g. <OutputPorts />
 */
export default function NodeShell({
  id,
  selected,
  isStart,
  className = "",
  icon,
  title,
  subtitle,
  tag,
  target = true,
  source = true,
  children,
  footer,
}) {
  const { deleteElements } = useReactFlow();
  const updateNodeInternals = useUpdateNodeInternals();

  // when a dot appears / disappears the canvas has to measure the card again
  useEffect(() => {
    updateNodeInternals(id);
  }, [id, source, target, updateNodeInternals]);

  return (
    <div className={`fd-node ${className} ${selected ? "is-selected" : ""}`}>
      {isStart && <span className="fd-node-start">Start</span>}

      <NodeToolbar isVisible={!!selected} position={Position.Top} offset={10}>
        <button
          type="button"
          className="fd-node-delete nodrag"
          onClick={() => deleteElements({ nodes: [{ id }] })}
        >
          <Trash2 size={12} />
          Delete
        </button>
      </NodeToolbar>

      {target && <Handle type="target" position={Position.Top} className="fd-handle" />}

      <header className="fd-node-head">
        <span className="fd-node-icon">{icon}</span>
        <div className="fd-node-titles">
          <div className="fd-node-title">{title}</div>
          {subtitle && <div className="fd-node-sub">{subtitle}</div>}
        </div>
        {tag && <span className="fd-node-tag">{tag}</span>}
      </header>

      {children && <div className="fd-node-body">{children}</div>}
      {footer}

      {source && <Handle type="source" position={Position.Bottom} className="fd-handle" />}
    </div>
  );
}

/**
 * Several outputs in a row along the bottom edge.
 *  ports = [{ id, label, tone }]  (id undefined = the normal "next" output,
 *  tone = "match" | "muted" for colour)
 */
export function OutputPorts({ ports }) {
  const nodeId = useNodeId();
  const updateNodeInternals = useUpdateNodeInternals();
  const signature = ports.map((p) => p.id ?? "").join("|");

  // options can be added / removed in the Inspector, so the canvas has to measure the dots again
  useEffect(() => {
    if (nodeId) updateNodeInternals(nodeId);
  }, [nodeId, signature, updateNodeInternals]);

  return (
    <div className="fd-ports">
      {ports.map((p, i) => (
        <div key={p.id ?? `default-${i}`} className={`fd-port ${p.tone ? `tone-${p.tone}` : ""}`}>
          <span className="fd-port-label">{p.label}</span>
          <Handle type="source" position={Position.Bottom} id={p.id} className="fd-handle" />
        </div>
      ))}
    </div>
  );
}