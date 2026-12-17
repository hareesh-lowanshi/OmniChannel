import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  ConnectionLineType,
  MarkerType,
  Panel,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  useReactFlow,
  useStore,
} from "@xyflow/react";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  LayoutGrid,
  Link2,
  MessageCircle,
  Maximize2,
  Minus,
  MousePointer2,
  Pencil,
  Plus,
} from "lucide-react";

import inspectorIcon from "../assets/Frame_52.svg";
import { NODE_DEFAULTS, canvasToFlow, flowToCanvas, layoutTopToBottom, makeEdgeId, makeId, pickStart } from "./flowJson";

import StartNode from "./nodes/StartNode";
import MessageNode from "./nodes/MessageNode";
import QuestionNode from "./nodes/QuestionNode";
import ChoiceNode from "./nodes/ChoiceNode";
import OpenAiNode from "./nodes/OpenAiNode";
import GeminiNode from "./nodes/GeminiNode";
import PromptNode from "./nodes/PromptNode";
import SetVariableNode from "./nodes/SetVariableNode";
import WebhookNode from "./nodes/WebhookNode";
import WhatsAppNode from "./nodes/WhatsAppNode";
import NotificationNode from "./nodes/NotificationNode";
import FlowSwitchNode from "./nodes/FlowSwitchNode";
import EmailSendNode from "./nodes/EmailSendNode";
import EmailTemplateNode from "./nodes/EmailTemplateNode";
import HandoffNode from "./nodes/HandoffNode";
import DeleteEdge from "./edges/DeleteEdge";

// same key is used by FlowSetupPanel when a step is dragged out of the panel
const STEP_DRAG_TYPE = "application/x-flow-step";

// key = step "type" in the flow JSON (must match NODE_DEFAULTS and the Flow Setup panel)
const nodeTypes = {
  start: StartNode,
  message: MessageNode,
  question: QuestionNode,
  choice: ChoiceNode,
  openai: OpenAiNode,
  gemini: GeminiNode,
  prompt: PromptNode,
  set_variable: SetVariableNode,
  webhook: WebhookNode,
  whatsapp: WhatsAppNode,
  notification: NotificationNode,
  flow_switch: FlowSwitchNode,
  email_send: EmailSendNode,
  email_template: EmailTemplateNode,
  handoff: HandoffNode,
};

// "deletable" is the edge type saved in ui.edges
const edgeTypes = { deletable: DeleteEdge };

/* ------------------------------ Edges ------------------------------ */
// Every line gets the same look, the "On match" line is orange.
// (the label on the line is drawn by DeleteEdge from the output handle id)
const decorateEdge = (e) => {
  const handle = e.sourceHandle && e.sourceHandle !== "default" ? e.sourceHandle : null;
  const color = handle === "match" ? "#F97316" : "#94A3B8";
  return {
    ...e,
    sourceHandle: handle,
    targetHandle: e.targetHandle ?? null,
    type: "deletable",
    style: { stroke: color, strokeWidth: 1.75 },
    markerEnd: { type: MarkerType.ArrowClosed, color, width: 16, height: 16 },
  };
};

/* ------------------------------ Adding / removing cards ------------------------------ */
const NODE_GAP = 60; // space between a card and the new card below it
const SHIFT = 220; // how far the cards after the new card move down

const makeNode = (kind, position) => ({
  id: makeId(),
  type: kind,
  draggable: true,
  position,
  data: { kind, ...JSON.parse(JSON.stringify(NODE_DEFAULTS[kind] ?? {})) },
});

// outputs of a card: [null] = one normal "next", [] = none (Handoff), ["opt_0", ...] = one per option
const outputHandles = (node) => {
  const { kind, choices, options, waKind } = node.data;
  if (kind === "handoff") return [];
  if (kind === "choice") return (choices ?? []).map((_, i) => `opt_${i}`);
  if (kind === "whatsapp" && ["buttons", "list"].includes(waKind)) return (options ?? []).map((_, i) => `opt_${i}`);
  return [null];
};

/**
 * Adds a new card below `anchorId` and connects it:  anchor -> new card -> old next card.
 * Choice / WhatsApp option cards connect the new card to their first free option.
 * Handoff and Choice cards cannot continue, so they are never put in the middle of a chain,
 * they are placed beside instead.
 */
function insertStepAfter(nodes, edges, anchorId, kind) {
  const anchor = nodes.find((n) => n.id === anchorId);
  if (!anchor) return null;

  const handles = outputHandles(anchor);
  const below = anchor.position.y + (anchor.measured?.height ?? 130) + NODE_GAP;

  const placeBeside = () => {
    const node = makeNode(kind, { x: anchor.position.x + 340, y: anchor.position.y });
    return { nodes: [...nodes, node], edges, newId: node.id };
  };

  // option cards: connect to the first option that has no line yet
  if (!handles.includes(null)) {
    const free = handles.find((h) => !edges.some((e) => e.source === anchor.id && e.sourceHandle === h));
    if (free === undefined) return placeBeside();

    const node = makeNode(kind, {
      x: anchor.position.x + (handles.indexOf(free) - (handles.length - 1) / 2) * 340,
      y: below,
    });
    const edge = decorateEdge({ id: makeEdgeId(anchor.id, free, node.id), source: anchor.id, sourceHandle: free, target: node.id });
    return { nodes: [...nodes, node], edges: [...edges, edge], newId: node.id };
  }

  const oldNext = edges.find((e) => e.source === anchor.id && !e.sourceHandle);
  const newCanContinue = outputHandles(makeNode(kind, { x: 0, y: 0 })).includes(null);
  if (oldNext && !newCanContinue) return placeBeside();

  const node = makeNode(kind, { x: anchor.position.x, y: below });

  // every card after the old next card moves down to make room
  const moved = new Set();
  if (oldNext) {
    const stack = [oldNext.target];
    while (stack.length) {
      const id = stack.pop();
      if (moved.has(id) || id === anchor.id) continue;
      moved.add(id);
      edges.forEach((e) => e.source === id && stack.push(e.target));
    }
  }

  const nextNodes = nodes.map((n) =>
    moved.has(n.id) ? { ...n, position: { ...n.position, y: n.position.y + SHIFT } } : n
  );
  const nextEdges = edges.filter((e) => e.id !== oldNext?.id);
  nextEdges.push(decorateEdge({ id: makeEdgeId(anchor.id, null, node.id), source: anchor.id, target: node.id }));
  if (oldNext) {
    nextEdges.push(decorateEdge({ id: makeEdgeId(node.id, null, oldNext.target), source: node.id, target: oldNext.target }));
  }

  return { nodes: [...nextNodes, node], edges: nextEdges, newId: node.id };
}

/* ------------------------------ Bottom toolbar ------------------------------ */
const toolBtn = "flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100";

function CanvasToolbar() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const zoom = useStore((s) => s.transform[2]);

  return (
    <Panel position="bottom-center">
      <div className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-white px-1.5 py-1.5 shadow-[0_2px_8px_rgba(15,23,42,0.08)] md:gap-1 md:px-2">
        <button type="button" aria-label="Select" className={toolBtn}><MousePointer2 size={14} /></button>
        <button type="button" aria-label="Fit view" onClick={() => fitView({ padding: 0.2 })} className={toolBtn}>
          <Maximize2 size={14} />
        </button>
        <button type="button" aria-label="Duplicate" className={toolBtn}><Copy size={14} /></button>

        <span className="mx-1 h-4 w-px bg-slate-200" />

        <button type="button" aria-label="Zoom out" onClick={() => zoomOut()} className={toolBtn}><Minus size={14} /></button>
        <span className="min-w-[40px] text-center text-[12px] font-semibold text-[#0A0A0A]">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Zoom in" onClick={() => zoomIn()} className={toolBtn}><Plus size={14} /></button>

        <span className="mx-1 h-4 w-px bg-slate-200" />

        <button type="button" aria-label="Draw" className={toolBtn}><Pencil size={14} /></button>
        <button type="button" aria-label="Link" className={toolBtn}><Link2 size={14} /></button>
        <button type="button" aria-label="Comment" className={toolBtn}><MessageCircle size={14} /></button>
      </div>
    </Panel>
  );
}

// Moves the view to a newly added card (rendered inside <ReactFlow>)
function FocusNewNode({ nodeId }) {
  const { getNode, setCenter, getZoom } = useReactFlow();

  useEffect(() => {
    if (!nodeId) return;
    const t = setTimeout(() => {
      const n = getNode(nodeId);
      if (!n) return;
      setCenter(n.position.x + 150, n.position.y + 60, { zoom: getZoom(), duration: 300 });
    }, 50);
    return () => clearTimeout(t);
  }, [nodeId, getNode, setCenter, getZoom]);

  return null;
}

/* ------------------------------ Canvas ------------------------------ */
/**
 *  initialFlow     : your flow JSON { start, steps, ui }, loaded once (use a `key` to load another one)
 *  onSave(flow)    : receives the flow JSON in the same { start, steps, ui } format
 *  onOpenSetup     : mobile pill (left) -> opens Flow Setup drawer
 *  onOpenInspector : mobile pill (right) -> opens Inspector drawer
 *  onSelectNode(n) : called when the selected card (or its data) changes:
 *                    { id, kind, data, isStart, startId } or null when nothing is selected
 *  ref.addStep({ type })              : add a card (any key of nodeTypes except start)
 *  ref.getFlow()                      : current flow JSON
 *  ref.updateNode(id, patch, meta)    : change the data of a card (used by the Inspector)
 *  ref.setStart(id)                   : make a card the start card
 *  ref.deleteNode(id)                 : delete a card
 */
const WorkflowCanvas = forwardRef(function WorkflowCanvas(
  { initialFlow, onSave, onCancel, onOpenSetup, onOpenInspector, onSelectNode },
  ref
) {
  const [initial] = useState(() => {
    const c = flowToCanvas(initialFlow);
    const edges = c.edges.map(decorateEdge);
    // saved positions are ignored: the flow always opens top to bottom
    return { ...c, edges, nodes: layoutTopToBottom(c.nodes, edges, c.start) };
  });
  const [nodes, setNodes] = useState(initial.nodes);
  const [edges, setEdges] = useState(initial.edges);
  const [focusId, setFocusId] = useState(null);
  const [savedStartId, setSavedStartId] = useState(initial.start);
  const rfRef = useRef(null);

  const startId = useMemo(() => pickStart(nodes, edges, savedStartId), [nodes, edges, savedStartId]);

  // the cards get `isStart` only to draw the "Start" badge (it is not saved)
  const renderNodes = useMemo(
    () => nodes.map((n) => ({ ...n, data: { ...n.data, isStart: n.id === startId } })),
    [nodes, startId]
  );

  // Selected card -> Inspector. Runs only when the selected card, its data or the start card changes
  // (not while a card is dragged).
  const selectedNode = useMemo(() => nodes.find((n) => n.selected) ?? null, [nodes]);
  const selectedId = selectedNode?.id ?? null;
  const selectedData = selectedNode?.data ?? null;

  useEffect(() => {
    onSelectNode?.(
      selectedId ? { id: selectedId, kind: selectedData.kind, data: selectedData, isStart: selectedId === startId, startId } : null
    );
  }, [selectedId, selectedData, startId, onSelectNode]);

  // Cards are free: they stay exactly where the user drops them.
  // The top to bottom layout is only applied when the flow is loaded and for a card that is added.
  const onNodesChange = useCallback((changes) => setNodes((s) => applyNodeChanges(changes, s)), []);
  const onEdgesChange = useCallback((changes) => setEdges((s) => applyEdgeChanges(changes, s)), []);

  // Each output can only point to one card (one "next" / "matchNext" / option),
  // so a new line from the same output replaces the old one.
  const onConnect = useCallback((params) => {
    const handle = params.sourceHandle ?? null;
    setEdges((snapshot) =>
      addEdge(
        decorateEdge({ ...params, sourceHandle: handle, id: makeEdgeId(params.source, handle, params.target) }),
        snapshot.filter((e) => !(e.source === params.source && (e.sourceHandle ?? null) === handle))
      )
    );
  }, []);

  // Deleting a card: if it had one card above and one "next" card below, join them so the flow is not cut
  const onNodesDelete = useCallback(
    (deleted) => {
      deleted.forEach((d) => {
        const incoming = edges.filter((e) => e.target === d.id);
        const outgoing = edges.filter((e) => e.source === d.id && !e.sourceHandle);
        if (incoming.length !== 1 || outgoing.length !== 1) return;

        const from = incoming[0];
        const to = outgoing[0].target;
        if (deleted.some((x) => x.id === from.source || x.id === to)) return;

        setEdges((eds) => [
          ...eds,
          decorateEdge({
            id: makeEdgeId(from.source, from.sourceHandle, to),
            source: from.source,
            sourceHandle: from.sourceHandle,
            target: to,
          }),
        ]);
      });
    },
    [edges]
  );

  const getFlow = useCallback(
    () => canvasToFlow({ nodes, edges, viewport: rfRef.current?.getViewport(), start: savedStartId }),
    [nodes, edges, savedStartId]
  );
  const handleSave = () => onSave?.(getFlow());

  // Inspector: change the data of one card.
  //  meta.removedOption = index of a Choice / WhatsApp option that was removed: its line is removed
  //  and the lines of the options after it move up by one.
  // Lines of outputs that no longer exist are removed too.
  const updateNode = useCallback((id, patch, meta = {}) => {
    const kind = rfRef.current?.getNode(id)?.data?.kind;

    setNodes((s) => s.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)));

    setEdges((s) => {
      const own = (e) => e.source === id;
      let next = s;

      if (meta.removedOption != null) {
        const removed = meta.removedOption;
        next = next
          .filter((e) => !(own(e) && e.sourceHandle === `opt_${removed}`))
          .map((e) => {
            const m = own(e) ? /^opt_(\d+)$/.exec(e.sourceHandle ?? "") : null;
            return m && Number(m[1]) > removed ? { ...e, sourceHandle: `opt_${Number(m[1]) - 1}` } : e;
          });
      }

      // WhatsApp card is no longer Buttons / List: its option outputs are gone
      if ("waKind" in patch && !["buttons", "list"].includes(patch.waKind)) {
        next = next.filter((e) => !(own(e) && String(e.sourceHandle ?? "").startsWith("opt_")));
      }

      // Gemini card stops holding the conversation: Matched / No match outputs are gone
      if (kind === "gemini" && patch.handoffOnMatch === false) {
        next = next.filter((e) => !(own(e) && (e.sourceHandle === "match" || e.sourceHandle === "no_match")));
      }

      return next;
    });
  }, []);

  // goes through React Flow so the line joining of onNodesDelete runs too
  const deleteNode = useCallback((id) => {
    rfRef.current?.deleteElements({ nodes: [{ id }] });
  }, []);

  // Click on a step in the Flow Setup panel:
  // below the selected card, or below the last card that can still get a "next" card.
  const addStep = useCallback(
    ({ type }) => {
      const anchor =
        nodes.find((n) => n.selected) ??
        nodes
          .filter((n) => outputHandles(n).includes(null) && !edges.some((e) => e.source === n.id && !e.sourceHandle))
          .sort((a, b) => b.position.y - a.position.y)[0] ??
        nodes[nodes.length - 1];

      const result = anchor
        ? insertStepAfter(nodes, edges, anchor.id, type)
        : (() => {
            const node = makeNode(type, { x: 0, y: 0 });
            return { nodes: [node], edges, newId: node.id };
          })();

      setNodes(result.nodes);
      setEdges(result.edges);
      setFocusId(result.newId);
    },
    [nodes, edges]
  );

  useImperativeHandle(
    ref,
    () => ({ addStep, getFlow, updateNode, setStart: setSavedStartId, deleteNode }),
    [addStep, getFlow, updateNode, deleteNode]
  );

  // Drag a step from the Flow Setup panel and drop it on the canvas
  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e) => {
      const raw = e.dataTransfer.getData(STEP_DRAG_TYPE);
      if (!raw || !rfRef.current) return;
      e.preventDefault();

      let step;
      try {
        step = JSON.parse(raw);
      } catch {
        return;
      }
      if (!NODE_DEFAULTS[step.type]) return;

      const point = rfRef.current.screenToFlowPosition({ x: e.clientX, y: e.clientY });

      // the card closest to the drop point (only cards that start above it)
      let anchor = null;
      let best = Infinity;
      nodes.forEach((n) => {
        if (point.y <= n.position.y) return;
        const bottom = n.position.y + (n.measured?.height ?? 130);
        const dist = Math.hypot(point.x - (n.position.x + 150), Math.max(0, point.y - bottom));
        if (dist < best) {
          best = dist;
          anchor = n;
        }
      });

      // close to a card: join the flow right below it
      if (anchor && best < 260) {
        const result = insertStepAfter(nodes, edges, anchor.id, step.type);
        setNodes(result.nodes);
        setEdges(result.edges);
        return;
      }

      // far from every card: place it where it was dropped, not connected yet
      setNodes((s) => [...s, makeNode(step.type, { x: point.x - 150, y: point.y - 40 })]);
    },
    [nodes, edges]
  );

  return (
    <section className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_6px_rgba(15,23,42,0.06)]">
      {/* mobile/tablet bar: Cancel | title | Save */}
      <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-slate-100 px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={onCancel}
          className="justify-self-start text-[13px] font-medium text-slate-500 hover:text-slate-800"
        >
          Cancel
        </button>
        <h3 className="text-[13px] font-semibold text-[#0A0A0A]">Automation Workflow</h3>
        <button
          type="button"
          onClick={handleSave}
          className="justify-self-end text-[13px] font-semibold text-[#0A6BFB] hover:text-blue-700"
        >
          Save
        </button>
      </div>

      {/* desktop: title + actions */}
      <div className="hidden shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3 lg:flex">
        <h3 className="text-[13px] font-semibold text-[#0A0A0A]">Automation Workflow</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-7 rounded-full border border-slate-200 bg-white px-3 text-[11px] font-medium text-[#0A0A0A] hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-7 rounded-full bg-[#0A6BFB] px-4 text-[11px] font-medium text-white hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>

      {/* React Flow needs a parent with a real width and height, so the wrapper is absolutely positioned */}
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0">
          <ReactFlow
            nodes={renderNodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodesDelete={onNodesDelete}
            deleteKeyCode={["Backspace", "Delete"]}
            isValidConnection={(c) => c.source !== c.target}
            connectionLineType={ConnectionLineType.SmoothStep}
            onInit={(instance) => {
              rfRef.current = instance;
            }}
            onDragOver={onDragOver}
            onDrop={onDrop}
            nodesDraggable
            fitView
            fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
            minZoom={0.1}
            className="bg-[#F8FAFC]"
          >
            <Background variant="dots" gap={16} size={1} color="#CBD5E1" />
            <CanvasToolbar />
            <FocusNewNode nodeId={focusId} />
          </ReactFlow>
        </div>

        {/* mobile/tablet: pills that open the side panels */}
        <button
          type="button"
          onClick={onOpenSetup}
          aria-label="Open flow setup"
          className="absolute left-0 top-3 z-10 flex h-10 items-center gap-1 rounded-r-xl bg-white pl-2.5 pr-2 text-slate-700 shadow-[0_2px_8px_rgba(15,23,42,0.12)] lg:hidden"
        >
          <LayoutGrid size={16} />
          <ChevronRight size={16} />
        </button>
        <button
          type="button"
          onClick={onOpenInspector}
          aria-label="Open inspector"
          className="absolute right-0 top-3 z-10 flex h-10 items-center gap-1.5 rounded-l-xl bg-white pl-2 pr-2 text-slate-700 shadow-[0_2px_8px_rgba(15,23,42,0.12)] lg:hidden"
        >
          <ChevronLeft size={16} />
          <img src={inspectorIcon} alt="" className="h-7 w-7" />
        </button>
      </div>
    </section>
  );
});

export default WorkflowCanvas;