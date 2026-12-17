import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, useReactFlow } from "@xyflow/react";
import { X } from "lucide-react";
import "./DeleteEdge.css";

// output handle id -> label shown on the line
const LABELS = {
  match: { text: "On match", tone: "match" },
  no_match: { text: "No match", tone: "muted" },
};

// Smooth step line for a top -> bottom flow. Shows a label for the Matched /
// No match outputs and a delete button while the line is selected.
export default function DeleteEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  sourceHandleId,
  markerEnd,
  style,
  selected = false,
}) {
  const { deleteElements } = useReactFlow();

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 14,
  });

  const label = LABELS[sourceHandleId];

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        interactionWidth={24}
        style={{
          ...style,
          stroke: selected ? "#0A6BFB" : style?.stroke,
          strokeWidth: selected ? 2.5 : style?.strokeWidth,
        }}
      />

      <EdgeLabelRenderer>
        <div
          className="fd-delete-edge nodrag nopan"
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
        >
          {label && <span className={`fd-edge-label tone-${label.tone}`}>{label.text}</span>}
          {selected && (
            <button
              type="button"
              className="fd-edge-delete"
              aria-label="Delete connection"
              onClick={() => deleteElements({ edges: [{ id }] })}
            >
              <X size={12} />
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}