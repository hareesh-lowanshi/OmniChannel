// Helpers for the Flow Designer and the All Workflows page: maps an API row to the shape the UI uses.

// flow_type value from the API -> label shown in the UI
export const FLOW_TYPE_LABELS = {
  WHATSAPP: "WhatsApp",
  WEB: "Website Widget",
};

// options of the Channel dropdown in Flow Setup
export const FLOW_CHANNEL_OPTIONS = Object.entries(FLOW_TYPE_LABELS).map(([value, label]) => ({ value, label }));

// channel of a new workflow (the old backend also starts with WEB)
export const DEFAULT_FLOW_TYPE = "WEB";

// route of the designer for one flow (must match the routes in managerRoutes.jsx).
// flowDesignerPath("new") opens a blank workflow.
export const flowDesignerPath = (id) => `/manager/flow-designer/${id}`;

const EMPTY_DEFINITION = { start: null, steps: {}, ui: {} };

// definition_json normally comes as an object, but it is parsed here if it ever comes as text
const parseDefinition = (value) => {
  if (!value) return EMPTY_DEFINITION;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return EMPTY_DEFINITION;
  }
};

// API row (GET /manager/flows and /manager/flows/:id) -> flow used by the pages
export const toFlow = (row = {}) => {
  const definition = parseDefinition(row.definition_json);
  const steps = definition.steps ?? {};
  const flowType = String(row.flow_type || "").toUpperCase();
  const isActive = Number(row.is_active) === 1;

  const triggerWords = String(row.trigger_words || "")
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean);

  return {
    id: row.id,
    name: row.name || "Untitled flow",
    isActive,
    status: isActive ? "Published" : "Draft",
    flowType,
    channelLabel: FLOW_TYPE_LABELS[flowType] || flowType || "-",
    triggerWords,
    startKeyword: triggerWords.length ? triggerWords.join(",") : "Default",
    // the text of the first card, shown as the description in the list
    description: steps[definition.start]?.text || "",
    nodeCount: Object.keys(steps).length,
    createdAt: row.created_at || null,
    // { start, steps, ui }, loaded into the canvas
    definition,
  };
};

// A blank workflow built in the browser: one starter Message card, Draft, no keywords.
// It is sent with POST on the first Save (id is null until then).
export const newFlow = () => {
  const startId = `node_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const text = "Hello 👋";

  return {
    id: null,
    name: "New Flow",
    isActive: false,
    status: "Draft",
    flowType: DEFAULT_FLOW_TYPE,
    channelLabel: FLOW_TYPE_LABELS[DEFAULT_FLOW_TYPE],
    triggerWords: [],
    startKeyword: "Default",
    description: text,
    nodeCount: 1,
    createdAt: null,
    definition: {
      start: startId,
      steps: { [startId]: { type: "message", text } },
      ui: {
        viewport: null,
        nodes: [{ id: startId, type: "message", position: { x: 0, y: 0 }, data: { text } }],
        edges: [],
      },
    },
  };
};

// Body of POST /manager/flows (first Save of a new workflow) and PUT /manager/flows/:id (Save).
//  meta       : { name, flowType, isActive } from the Flow Setup panel
//  definition : the { start, steps, ui } JSON from the canvas
export const toFlowPayload = ({ flow, meta, definition }) => ({
  name: meta.name.trim(),
  flow_type: meta.flowType,
  is_active: meta.isActive ? 1 : 0,
  trigger_words: flow.triggerWords.length ? flow.triggerWords.join(",") : null,
  definition_json: definition,
});

// The id of the workflow just created, from the POST response ({ ok, data: { id, ... } })
export const createdFlowId = (body) =>
  body?.data?.id ?? body?.id ?? body?.flowId ?? body?.flow_id ?? body?.insertId ?? null;