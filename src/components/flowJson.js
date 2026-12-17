/* Converts between your flow JSON ({ start, steps, ui }) and the canvas (React Flow nodes / edges). */

// Default values for a card dropped / added from the Flow Setup panel.
// The keys are the step "type" values and must match nodeTypes in WorkflowCanvas.
export const NODE_DEFAULTS = {
  message: { text: "New message" },
  question: { text: "Your question?", saveAs: "answer" },
  choice: {
    text: "Choose an option",
    saveAs: "choice",
    choices: [{ label: "Option 1" }, { label: "Option 2" }],
  },
  openai: {
    text: "",
    model: "gpt-4.1-mini",
    temperature: 0.4,
    max_output_tokens: 250,
    persona: "You are a helpful customer support assistant. Be concise.",
    promptTemplate: "User: {{last_user_message}}",
    saveAs: "ai_reply",
    triggerWords: "transfer,agent,human,representative",
    handoffOnMatch: true,
    confirmBeforeHandoff: true,
    confirmText: "",
    cancelText: "",
    confirmYes: "",
    confirmNo: "",
  },
  gemini: {
    text: "",
    model: "gemini-1.5-flash",
    promptTemplate: "User: {{last_user_message}}",
    saveAs: "ai_reply",
    handoffOnMatch: false,
  },
  prompt: { promptTemplate: "", saveAs: "prompt" },
  set_variable: { key: "", value: "" },
  webhook: { method: "POST", url: "", saveAs: "webhook_response" },
  whatsapp: { waKind: "text", text: "", options: [] },
  notification: { target: "assigned_agent", title: "", message: "" },
  flow_switch: { targetFlowName: "", text: "" },
  email_send: { subject: "", text: "", body_html: "" },
  email_template: { templateName: "", bodyParams: [] },
  handoff: {
    text: "Connecting you to agent…",
    mode: "AUTO_ASSIGN",
    queueId: "",
    queueCode: "",
    queueName: "",
    stickyAgent: false,
    queuePriority: 5,
    stickyFallbackType: "NORMAL",
    fallbackQueueId: "",
    fallbackQueueCode: "",
    fallbackQueueName: "",
    fallbackAgentId: "",
    fallbackAgentName: "",
  },
};

export const makeId = () => `node_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
export const makeEdgeId = (source, handle, target) => `e_${source}_${handle ?? "out"}_${target}_${Date.now()}`;

// "steps" keeps these as arrays, "ui" keeps them as comma separated text
const LIST_FIELDS = ["triggerWords", "confirmYes", "confirmNo"];
const toText = (v) => (Array.isArray(v) ? v.join(",") : v ?? "");
const toList = (v) =>
  Array.isArray(v)
    ? v
    : String(v ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

/* ------------------------------ Links between cards ------------------------------ */
// Output handle -> field of the step that holds the target card:
//   no handle   -> next          "match"    -> matchNext      "no_match" -> noMatchNext
//   "opt_<i>"   -> choices[i].next (Choice) / options[i].next (WhatsApp buttons / list)
const OPTION_FIELD = { choice: "choices", whatsapp: "options" };

// every { handle, target } a step points to
const stepLinks = (s = {}) =>
  [
    s.next && { handle: null, target: s.next },
    s.matchNext && { handle: "match", target: s.matchNext },
    s.noMatchNext && { handle: "no_match", target: s.noMatchNext },
    ...(Array.isArray(s.choices) ? s.choices : []).map((c, i) => c?.next && { handle: `opt_${i}`, target: c.next }),
    ...(Array.isArray(s.options) ? s.options : []).map((o, i) => o?.next && { handle: `opt_${i}`, target: o.next }),
  ].filter(Boolean);

// card data used by the canvas (lists as text, links come from edges)
function cardData(kind, ...sources) {
  const merged = Object.assign({}, NODE_DEFAULTS[kind], ...sources);
  delete merged.type;
  delete merged.next;
  delete merged.matchNext;
  delete merged.noMatchNext;
  LIST_FIELDS.forEach((k) => {
    if (k in merged) merged[k] = toText(merged[k]);
  });
  return { kind, ...merged };
}

// node type = card kind (message, openai, ...), so React Flow picks the right component
const makeCanvasNode = (id, kind, position, ...sources) => ({
  id,
  type: kind,
  position,
  data: cardData(kind, ...sources),
});

// The start card: the saved one if it still exists, else the first card nothing points to
export function pickStart(nodes, edges, preferred) {
  if (nodes.some((n) => n.id === preferred)) return preferred;
  const targets = new Set(edges.map((e) => e.target));
  return (nodes.find((n) => !targets.has(n.id)) ?? nodes[0])?.id ?? null;
}

/* JSON -> canvas */
export function flowToCanvas(flow) {
  const steps = flow?.steps ?? {};
  const ui = flow?.ui ?? {};
  const ids = Object.keys(steps);

  let nodes;
  if (ui.nodes?.length) {
    // "steps" is what the bot runs, so it wins over the copy inside ui.nodes[].data
    nodes = ui.nodes.map((n) =>
      makeCanvasNode(
        n.id,
        steps[n.id]?.type ?? n.type,
        { x: n.position?.x ?? 0, y: n.position?.y ?? 0 },
        n.data,
        steps[n.id]
      )
    );
    ids
      .filter((id) => !nodes.some((n) => n.id === id))
      .forEach((id, i) => nodes.push(makeCanvasNode(id, steps[id].type, { x: 400, y: i * 180 }, steps[id])));
  } else {
    // no layout saved: lay the cards out top to bottom
    const depth = {};
    const queue = [[flow?.start, 0]];
    while (queue.length) {
      const [id, d] = queue.shift();
      if (!steps[id] || id in depth) continue;
      depth[id] = d;
      stepLinks(steps[id]).forEach((l) => queue.push([l.target, d + 1]));
    }
    const used = {};
    nodes = ids.map((id) => {
      const d = depth[id] ?? 0;
      used[d] = (used[d] ?? -1) + 1;
      return makeCanvasNode(id, steps[id].type, { x: used[d] * 340, y: d * 180 }, steps[id]);
    });
  }

  let edges;
  if (ui.edges?.length) {
    edges = ui.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle ?? null,
      targetHandle: e.targetHandle ?? null,
    }));
  } else {
    edges = [];
    ids.forEach((id) =>
      stepLinks(steps[id]).forEach(({ handle, target }) =>
        edges.push({ id: `e_${id}_${handle ?? "out"}_${target}`, source: id, target, sourceHandle: handle, targetHandle: null })
      )
    );
  }

  return { nodes, edges, viewport: ui.viewport ?? null, start: flow?.start ?? null };
}

/* canvas -> JSON */
export function canvasToFlow({ nodes, edges, viewport, start }) {
  const target = (id, handle) => edges.find((e) => e.source === id && (e.sourceHandle ?? null) === handle)?.target;
  const round = (v) => Math.round(v * 100) / 100;

  const steps = {};
  nodes.forEach((n) => {
    // isStart is only used to draw the "Start" badge, it is not saved
    const { kind, isStart, ...fields } = n.data;
    LIST_FIELDS.forEach((k) => {
      if (k in fields) fields[k] = toList(fields[k]);
    });

    const step = { type: kind, ...fields };
    const next = target(n.id, null);
    const matchNext = target(n.id, "match");
    const noMatchNext = target(n.id, "no_match");
    if (next) step.next = next;
    if (matchNext) step.matchNext = matchNext;
    if (noMatchNext) step.noMatchNext = noMatchNext;

    // Choice / WhatsApp options: every option keeps its own "next"
    const optionField = OPTION_FIELD[kind];
    if (optionField && Array.isArray(fields[optionField])) {
      step[optionField] = fields[optionField].map((option, i) => {
        const { next: _old, ...rest } = option ?? {};
        const to = target(n.id, `opt_${i}`);
        return to ? { ...rest, next: to } : rest;
      });
    }

    steps[n.id] = step;
  });

  return {
    start: pickStart(nodes, edges, start),
    steps,
    ui: {
      viewport: viewport ?? null,
      nodes: nodes.map((n) => ({
        id: n.id,
        type: n.data.kind,
        position: { x: round(n.position.x), y: round(n.position.y) },
        data: (({ kind, isStart, ...rest }) => ({ ...rest, type: kind }))(n.data),
      })),
      edges: edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle ?? null,
        targetHandle: e.targetHandle ?? null,
        type: "deletable",
      })),
    },
  };
}

/* Checks the JSON before it is saved. Returns a list of problems (empty = fine). */
export function validateFlow(flow) {
  const steps = flow?.steps ?? {};
  const ids = Object.keys(steps);
  if (!ids.length) return ["The flow is empty."];

  const name = (id) => steps[id].text || steps[id].model || id;
  const issues = [];

  const seen = new Set();
  const stack = [flow.start];
  while (stack.length) {
    const id = stack.pop();
    if (!id || seen.has(id) || !steps[id]) continue;
    seen.add(id);
    stepLinks(steps[id]).forEach((l) => stack.push(l.target));
  }
  ids.filter((id) => !seen.has(id)).forEach((id) => issues.push(`"${name(id)}" is not connected to the start.`));

  ids.forEach((id) => {
    const s = steps[id];
    if (s.type !== "openai" && s.type !== "gemini") return;
    const label = s.type === "openai" ? "OpenAI" : "Gemini";
    if (s.handoffOnMatch && s.triggerWords?.length && !s.matchNext)
      issues.push(`${label} step: handoff on match is on, but nothing is connected to "On match".`);
    if (s.confirmBeforeHandoff && (!s.confirmText || !s.confirmYes?.length || !s.confirmNo?.length))
      issues.push(`${label} step: confirm before handoff is on, but confirm text / yes / no words are empty.`);
  });
  return issues;
}

/* ------------------------------ Top to bottom layout ------------------------------ */
const CARD_WIDTH = 300;
const COLUMN_GAP = 340; // distance between two cards on the same row (centre to centre)
const ROW_GAP = 70; // empty space between two rows
const GUESS_HEIGHT = {
  message: 120,
  question: 140,
  choice: 210,
  openai: 220,
  gemini: 150,
  prompt: 140,
  set_variable: 140,
  webhook: 150,
  whatsapp: 170,
  notification: 140,
  flow_switch: 120,
  email_send: 150,
  email_template: 120,
  handoff: 170,
};

// left to right order of the outputs of one card
const handleOrder = (h) => (h == null ? 0 : h === "match" ? 1 : h === "no_match" ? 2 : 10 + Number(String(h).slice(4)));

/**
 * Puts every connected card in rows from top to bottom: a card is always below the card(s) that point to it.
 * Cards that have no line yet keep the position they have.
 * `pinned` = ids of cards the user moved by hand: they stay where they are, and the cards below follow them.
 */
export function layoutTopToBottom(nodes, edges, start, pinned = new Set()) {
  const linked = new Set();
  edges.forEach((e) => {
    linked.add(e.source);
    linked.add(e.target);
  });
  const ids = nodes.filter((n) => linked.has(n.id)).map((n) => n.id);
  if (!ids.length) return nodes;

  // row of every card = the longest way to it from a card nothing points to
  const hasParent = new Set(edges.map((e) => e.target));
  let roots = ids.filter((id) => !hasParent.has(id));
  if (!roots.length) roots = [ids.includes(start) ? start : ids[0]]; // loop: start from the start card
  roots.sort((a, b) => (a === start ? -1 : b === start ? 1 : 0));

  const depth = {};
  roots.forEach((id) => (depth[id] = 0));
  for (let i = 0; i < ids.length; i++) {
    let changed = false;
    edges.forEach((e) => {
      if (depth[e.source] === undefined || roots.includes(e.target)) return; // never move a top card down
      if (depth[e.target] === undefined || depth[e.source] + 1 > depth[e.target]) {
        depth[e.target] = depth[e.source] + 1;
        changed = true;
      }
    });
    if (!changed) break;
  }
  ids.forEach((id) => (depth[id] ??= 0));

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const height = (id) => byId[id].measured?.height ?? GUESS_HEIGHT[byId[id].data?.kind] ?? 130;
  const rows = [];
  ids.forEach((id) => (rows[depth[id]] ??= []).push(id));

  const centreX = {};
  const pos = {};
  let y = 0;
  rows.forEach((row, d) => {
    if (!row) return;

    // order: under the parents, outputs left to right (next, on match, no match, option 1, 2, ...)
    const wanted = row.map((id, i) => {
      const parents = edges.filter((e) => e.target === id && centreX[e.source] !== undefined);
      const x = parents.length
        ? parents.reduce((sum, e) => sum + centreX[e.source], 0) / parents.length
        : 0;
      const ord = parents.length ? Math.min(...parents.map((e) => handleOrder(e.sourceHandle ?? null))) : 0;
      return { id, x, ord, i };
    });
    if (d > 0) wanted.sort((a, b) => a.x - b.x || a.ord - b.ord || a.i - b.i);
    else wanted.sort((a, b) => (a.id === start ? -1 : b.id === start ? 1 : a.i - b.i));

    // keep each card under its parents, push right when two cards are too close
    let prev = -Infinity;
    const xs = wanted.map((w) => (prev = Math.max(w.x, prev + COLUMN_GAP)));
    const shift = wanted.reduce((s, w) => s + w.x, 0) / wanted.length - xs.reduce((s, x) => s + x, 0) / xs.length;
    wanted.forEach((w, i) => {
      const moved = pinned.has(w.id);
      centreX[w.id] = moved ? byId[w.id].position.x + CARD_WIDTH / 2 : xs[i] + shift;
      pos[w.id] = moved ? { ...byId[w.id].position } : { x: xs[i] + shift - CARD_WIDTH / 2, y };
    });

    y += Math.max(...row.map(height)) + ROW_GAP;
  });

  return nodes.map((n) => {
    const p = pos[n.id];
    if (!p || (Math.abs(p.x - n.position.x) < 0.5 && Math.abs(p.y - n.position.y) < 0.5)) return n;
    return { ...n, position: p };
  });
}